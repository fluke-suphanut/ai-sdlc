"""Check the product detail interactions in headless Chrome."""

import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Optional
from urllib.request import urlopen

import websocket


def check(url: str, width: int = 1440, height: int = 900) -> None:
    profile = Path(tempfile.mkdtemp(prefix="ai-sdlc-product-"))
    process = subprocess.Popen(
        [
            r"C:\Program Files\Google\Chrome\Application\chrome.exe",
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
            result = call("Runtime.evaluate", {"expression": expression, "returnByValue": True})
            return result["result"].get("value")

        def state() -> dict:
            return evaluate("""(() => ({
              quantity: Number(document.querySelector('[data-quantity-value]')?.textContent),
              decrementDisabled: document.querySelector('[aria-label="Decrease quantity"]')?.disabled,
              incrementDisabled: document.querySelector('[aria-label="Increase quantity"]')?.disabled,
              bagCount: Number(document.querySelector('[data-bag-count]')?.textContent),
              selectedThumb: [...document.querySelectorAll('[data-gallery-thumb]')].findIndex(el => el.getAttribute('aria-pressed') === 'true'),
              imageAlt: document.querySelector('.pd-gallery-main img')?.alt,
              saved: document.querySelector('[data-save-button]')?.getAttribute('aria-pressed'),
              dialogOpen: !!document.querySelector('dialog')?.open,
              dialogTitle: document.querySelector('dialog h2')?.textContent,
              dialogDescription: document.querySelector('dialog .nt-dialog-description')?.textContent,
              focusedAdd: document.activeElement?.hasAttribute('data-add-to-bag') ?? false,
              focusedBag: document.activeElement?.hasAttribute('data-bag-open') ?? false,
              overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
            }))()""")

        try:
            call("Page.enable")
            call("Emulation.setDeviceMetricsOverride", {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": False})
            for _ in range(120):
                if evaluate("!!document.querySelector('[data-add-to-bag]')"):
                    break
                time.sleep(0.25)
            else:
                raise AssertionError("Product page did not render")

            assert not state()["overflow"], "Page overflows horizontally"
            for _ in range(40):
                evaluate("document.querySelector('[data-gallery-thumb=\"1\"]').click()")
                time.sleep(0.25)
                if state()["selectedThumb"] == 1:
                    break
            else:
                raise AssertionError("Gallery did not select second image")
            assert "Close view" in state()["imageAlt"], "Main image did not change"

            for _ in range(11):
                evaluate("document.querySelector('[aria-label=\"Increase quantity\"]').click()")
            time.sleep(0.2)
            assert state()["quantity"] == 10 and state()["incrementDisabled"], "Quantity maximum failed"
            for _ in range(11):
                evaluate("document.querySelector('[aria-label=\"Decrease quantity\"]').click()")
            time.sleep(0.2)
            assert state()["quantity"] == 1 and state()["decrementDisabled"], "Quantity minimum failed"
            evaluate("document.querySelector('[aria-label=\"Increase quantity\"]').click()")
            time.sleep(0.2)
            assert state()["quantity"] == 2, "Quantity did not increase"

            evaluate("document.querySelector('[data-add-to-bag]').click()")
            for _ in range(40):
                if state()["dialogOpen"]:
                    break
                time.sleep(0.25)
            assert state()["bagCount"] == 2, "Bag count did not update"
            assert "2 Wireless Headphones added" in state()["dialogDescription"], "Add confirmation is incorrect"
            call("Input.dispatchKeyEvent", {"type": "keyDown", "key": "Escape", "code": "Escape", "windowsVirtualKeyCode": 27})
            call("Input.dispatchKeyEvent", {"type": "keyUp", "key": "Escape", "code": "Escape", "windowsVirtualKeyCode": 27})
            time.sleep(0.3)
            assert not state()["dialogOpen"] and state()["focusedAdd"], "Dialog did not close and return focus"

            evaluate("document.querySelector('[data-save-button]').click()")
            time.sleep(0.2)
            assert state()["saved"] == "true", "Save action did not update"
            evaluate("document.querySelector('[data-bag-open]').click()")
            time.sleep(0.3)
            assert state()["dialogOpen"] and state()["dialogTitle"] == "Your bag", "Bag button did not open summary"
            assert "$79.98" in state()["dialogDescription"], "Bag subtotal is incorrect"
            evaluate("document.querySelector('dialog [data-dialog-close]').click()")
            time.sleep(0.3)
            assert not state()["dialogOpen"] and state()["focusedBag"], "Bag dialog did not return focus"
            print(f"PASS {width}px: gallery, quantity limits, add to bag, dialog, save, bag summary, responsive width")
        finally:
            connection.close()
    finally:
        process.terminate()
        process.wait(timeout=10)


if __name__ == "__main__":
    check(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1440, int(sys.argv[3]) if len(sys.argv) > 3 else 900)
