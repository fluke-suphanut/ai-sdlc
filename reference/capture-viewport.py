"""Capture a page at an exact CSS viewport using headless Chrome DevTools."""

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


def capture(url: str, width: int, height: int, output: Path, scroll_y: int = 0) -> None:
    profile = Path(tempfile.mkdtemp(prefix="ai-sdlc-cdp-"))
    chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    flags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
    process = subprocess.Popen(
        [
            chrome,
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            "--no-default-browser-check",
            "--hide-scrollbars",
            "--remote-debugging-port=0",
            "--remote-allow-origins=*",
            f"--user-data-dir={profile}",
            url,
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=flags,
    )

    try:
        port_file = profile / "DevToolsActivePort"
        for _ in range(100):
            if port_file.exists():
                break
            time.sleep(0.1)
        else:
            raise RuntimeError("Chrome debugging port did not start")

        port = int(port_file.read_text().splitlines()[0])
        with urlopen(f"http://127.0.0.1:{port}/json/list", timeout=10) as response:
            pages = json.load(response)
        page = next(item for item in pages if item["type"] == "page")
        connection = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=60)
        call_id = 0

        def call(method: str, params: Optional[dict] = None) -> dict:
            nonlocal call_id
            call_id += 1
            connection.send(json.dumps({"id": call_id, "method": method, "params": params or {}}))
            while True:
                message = json.loads(connection.recv())
                if message.get("id") != call_id:
                    continue
                if "error" in message:
                    raise RuntimeError(message["error"])
                return message.get("result", {})

        try:
            call("Page.enable")
            call(
                "Emulation.setDeviceMetricsOverride",
                {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": False},
            )
            for _ in range(80):
                ready = call("Runtime.evaluate", {"expression": "document.readyState === 'complete'"})
                if ready.get("result", {}).get("value"):
                    break
                time.sleep(0.25)
            time.sleep(1)
            viewport = call("Runtime.evaluate", {"expression": "window.innerWidth"})
            screenshot_params = {"format": "png", "captureBeyondViewport": bool(scroll_y)}
            if scroll_y:
                screenshot_params["clip"] = {"x": 0, "y": scroll_y, "width": width, "height": height, "scale": 1}
            image = call("Page.captureScreenshot", screenshot_params)
            output.write_bytes(base64.b64decode(image["data"]))
            print(f"viewport={viewport['result']['value']} screenshot={output}")
        finally:
            connection.close()
    finally:
        process.terminate()
        process.wait(timeout=10)


if __name__ == "__main__":
    capture(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), Path(sys.argv[4]), int(sys.argv[5]) if len(sys.argv) > 5 else 0)
