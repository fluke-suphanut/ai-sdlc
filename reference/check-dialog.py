"""Exercise the Dialog demo in Chrome through DevTools."""

import base64
import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Optional
from urllib.request import urlopen

import websocket


def check(url: str, width: int = 1280, height: int = 800, screenshot: Optional[Path] = None) -> None:
    profile = Path(tempfile.mkdtemp(prefix="ai-sdlc-dialog-"))
    chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    process = subprocess.Popen(
        [
            chrome,
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            "--remote-debugging-port=0",
            "--remote-allow-origins=*",
            f"--user-data-dir={profile}",
            url,
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0,
    )
    try:
        port_file = profile / "DevToolsActivePort"
        for _ in range(100):
            if port_file.exists():
                break
            time.sleep(0.1)
        else:
            raise RuntimeError("Chrome did not start")

        port = int(port_file.read_text().splitlines()[0])
        with urlopen(f"http://127.0.0.1:{port}/json/list", timeout=10) as response:
            page = next(item for item in json.load(response) if item["type"] == "page")
        connection = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=60)
        call_id = 0

        def call(method: str, params: Optional[dict] = None) -> dict:
            nonlocal call_id
            call_id += 1
            connection.send(json.dumps({"id": call_id, "method": method, "params": params or {}}))
            while True:
                message = json.loads(connection.recv())
                if message.get("id") == call_id:
                    if "error" in message:
                        raise RuntimeError(message["error"])
                    return message.get("result", {})

        def evaluate(expression: str):
            response = call("Runtime.evaluate", {"expression": expression, "returnByValue": True})
            return response["result"].get("value")

        def state() -> dict:
            return evaluate("""(() => {
              const demo = document.querySelector('[data-dialog-demo]');
              const dialog = demo?.querySelector('dialog');
              return {
                open: !!dialog?.open,
                closeFocused: document.activeElement?.hasAttribute('data-dialog-close') ?? false,
                triggerFocused: document.activeElement?.hasAttribute('data-dialog-open') ?? false,
                active: document.activeElement?.outerHTML?.slice(0, 180) ?? '',
                status: demo?.querySelector('[data-dialog-status]')?.textContent ?? ''
              };
            })()""")

        try:
            call("Page.enable")
            call("Emulation.setDeviceMetricsOverride", {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": False})
            for _ in range(160):
                if evaluate("!!document.querySelector('[data-dialog-open]')"):
                    break
                time.sleep(0.25)
            else:
                raise AssertionError("Dialog demo did not render")

            for _ in range(40):
                evaluate("document.querySelector('[data-dialog-open]').click()")
                time.sleep(0.25)
                if state()["open"]:
                    break
            else:
                raise AssertionError("Trigger did not open the Dialog")
            assert state()["closeFocused"], "Close button did not receive focus"
            if screenshot:
                image = call("Page.captureScreenshot", {"format": "png"})
                screenshot.write_bytes(base64.b64decode(image["data"]))

            call("Input.dispatchKeyEvent", {"type": "keyDown", "key": "Escape", "code": "Escape", "windowsVirtualKeyCode": 27})
            call("Input.dispatchKeyEvent", {"type": "keyUp", "key": "Escape", "code": "Escape", "windowsVirtualKeyCode": 27})
            time.sleep(0.25)
            assert not state()["open"], "Escape did not close the Dialog"
            assert state()["triggerFocused"], f"Focus did not return to the trigger: {state()}"

            evaluate("document.querySelector('[data-dialog-open]').click()")
            time.sleep(0.2)
            evaluate("document.querySelector('dialog [data-dialog-close]').click()")
            time.sleep(0.25)
            assert not state()["open"], "Close button did not close the Dialog"

            evaluate("document.querySelector('[data-dialog-open]').click()")
            time.sleep(0.2)
            call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": 5, "y": 5, "button": "left", "clickCount": 1})
            call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": 5, "y": 5, "button": "left", "clickCount": 1})
            time.sleep(0.25)
            assert not state()["open"], "Backdrop click did not close the Dialog"

            evaluate("document.querySelector('[data-dialog-open]').click()")
            time.sleep(0.2)
            evaluate("document.querySelector('dialog [data-dialog-primary]').click()")
            time.sleep(0.25)
            final = state()
            assert not final["open"], "Primary action did not close the Dialog"
            assert "saved to favorites" in final["status"], "Primary action did not update the demo"
            for _ in range(20):
                evaluate("document.querySelector('.ds-quantity-demo [aria-label=\"Increase quantity\"]').click()")
                time.sleep(0.2)
                value = evaluate("Number(document.querySelector('.ds-quantity-demo [data-quantity-value]').textContent)")
                if value > 1:
                    break
            assert value > 1, "Quantity demo did not respond"
            print(f"PASS {url}: dialog and quantity controls")
        finally:
            connection.close()
    finally:
        process.terminate()
        process.wait(timeout=10)


if __name__ == "__main__":
    check(
        sys.argv[1],
        int(sys.argv[2]) if len(sys.argv) > 2 else 1280,
        int(sys.argv[3]) if len(sys.argv) > 3 else 800,
        Path(sys.argv[4]) if len(sys.argv) > 4 else None,
    )
