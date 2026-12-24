"""Makes the store pictures from the real popup. Run `npm run build` first.

The popup opens on simple local test pages. Only the copy used here is allowed to read localhost.
"""
import base64, functools, http.server, json, pathlib, shutil, tempfile, threading
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
out = root / "store/screenshots"
SHOTS = [
    ("1-camera-high", "Know before you buy", "See what a product needs from its maker, right on the store page.",
     "Google Nest Doorbell (Battery)", "Google", ""),
    ("2-works-offline", "Find ones that work offline", "A low lock-in score means you depend less on the company.",
     "Lutron Caseta Smart Dimmer Switch", "Lutron", "PD-6WCL"),
    ("3-security-note", "Hear about known problems", "Data breaches and security flaws show up when there's something worth knowing.",
     "Govee Smart Plug 15A, WiFi Bluetooth Outlet", "Govee", "H5080"),
    ("4-z-wave", "Thousands of Zigbee and Z-Wave devices", "With pairing help for many of them.",
     "Zooz Z-Wave Plus On Off Wall Switch ZEN71", "ZOOZ", "ZEN71"),
]
STYLE = """*{box-sizing:border-box;margin:0}body{background:#2f5252;font-family:'Source Sans 3','Open Sans','DejaVu Sans',sans-serif;overflow:hidden}
.shot{width:1280px;height:800px;display:grid;grid-template-columns:1fr 520px;align-items:center;gap:56px;padding:0 76px 0 84px}
h1{color:#fff;font-size:58px;line-height:1.1;letter-spacing:-.01em}p{color:#d5e3e0;font-size:28px;line-height:1.4;margin-top:24px}
.pop{justify-self:end;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.4);display:block}
.tile{width:440px;height:280px;display:grid;place-items:center;background:#3f6b6b}.tile svg{width:176px;height:176px}"""

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    tmp = pathlib.Path(tmp)
    ext, pages = tmp / "ext", tmp / "pages"
    shutil.copytree(root / "dist", ext)
    pages.mkdir()
    manifest = json.loads((ext / "manifest.json").read_text())
    manifest["host_permissions"] = ["http://localhost/*"]
    (ext / "manifest.json").write_text(json.dumps(manifest))
    for name, _, _, title, brand, model in SHOTS:
        product = {"@type": "Product", "name": title, "brand": {"name": brand}, "model": model}
        (pages / f"{name}.html").write_text(f'<meta charset="utf-8"><script type="application/ld+json">{json.dumps(product)}</script>')

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args): pass
    server = http.server.ThreadingHTTPServer(("localhost", 0), functools.partial(Quiet, directory=str(pages)))
    threading.Thread(target=server.serve_forever, daemon=True).start()

    browser = p.chromium.launch_persistent_context(
        str(tmp / "profile"), channel="chrome", headless=False, color_scheme="light", device_scale_factor=2,
        viewport={"width": 360, "height": 1000},
        args=["--headless=new", "--no-sandbox", f"--disable-extensions-except={ext}", f"--load-extension={ext}"],
        ignore_default_args=["--disable-extensions"])
    page = browser.new_page()
    page.goto("chrome://extensions")
    page.wait_for_timeout(600)
    ext_id = page.evaluate("()=>document.querySelector('extensions-manager').shadowRoot.querySelector('extensions-item-list').shadowRoot.querySelector('extensions-item').id")
    popups = {}
    for name, *_ in SHOTS:
        store = browser.new_page()
        store.goto(f"http://localhost:{server.server_port}/{name}.html")
        popup = browser.new_page()
        popup.add_init_script(f"const q=chrome.tabs.query.bind(chrome.tabs);chrome.tabs.query=async()=>(await q({{}})).filter(t=>t.url?.endsWith('/{name}.html'))")
        popup.goto(f"chrome-extension://{ext_id}/popup.html")
        popup.wait_for_selector(".data-date")
        print(name, "|", popup.locator("main").inner_text().replace("\n", " / ")[:230])
        popups[name] = popup.locator("body").screenshot()
        store.close(); popup.close()
    browser.close()

    plain = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
    out.mkdir(exist_ok=True)
    view = plain.new_page(viewport={"width": 1280, "height": 800})
    for name, title, text, *_ in SHOTS:
        image = popups[name]
        width, height = (int.from_bytes(image[i:i + 4], "big") for i in (16, 20))
        shown = min(500, 700 * width / height)
        src = base64.b64encode(image).decode()
        view.set_content(f'<style>{STYLE}</style><div class="shot"><div><h1>{title}</h1><p>{text}</p></div><img class="pop" width="{shown:.0f}" src="data:image/png;base64,{src}"></div>')
        view.wait_for_timeout(150)
        view.screenshot(path=out / f"{name}.png")
    view.set_viewport_size({"width": 440, "height": 280})
    icon = (root / "store/icon.svg").read_text()
    view.set_content(f'<style>{STYLE}</style><div class="tile">{icon}</div>')
    view.screenshot(path=out / "promo-small.png")
    view.set_viewport_size({"width": 300, "height": 300})
    view.set_content(f'<style>*{{margin:0}}svg{{width:300px;height:300px;display:block}}</style>{icon}')
    view.screenshot(path=out / "logo-300.png", omit_background=True)
    plain.close()
