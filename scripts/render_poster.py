"""Render the live Three.js scene in its original pose for the static fallback."""
from argparse import ArgumentParser
from base64 import b64decode
from io import BytesIO
from os import environ
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("url", nargs="?", default="http://localhost:5173/")
    args = parser.parse_args()
    public = Path(__file__).resolve().parents[1] / "public" / "media"
    launch = {"args": ["--enable-webgl", "--enable-unsafe-swiftshader"]}
    if browser_path := environ.get("PORTFOLIO_CHROMIUM_PATH"):
        launch["executable_path"] = browser_path

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(**launch)
        page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=1.6)
        page.goto(args.url, wait_until="networkidle")
        page.locator(".hero-figure.has-3d").wait_for(timeout=15000)
        shot = page.locator("[data-canvas] canvas").evaluate("""canvas => {
          const detail = {};
          canvas.dispatchEvent(new CustomEvent("assembly:snapshot", { detail }));
          return detail.data;
        }""")
        browser.close()
    if not shot:
        raise SystemExit("Open the portfolio on the development server to render the poster.")
    source = Image.open(BytesIO(b64decode(shot.split(",", 1)[1]))).convert("RGBA")
    for width in (640, 800, 1080):
        poster = source.resize((width, round(source.height * width / source.width)), Image.Resampling.LANCZOS)
        path = public / f"assembly-{width}.webp"
        poster.save(path, quality=87, method=6)
        print(f"{path.name}: {poster.width}x{poster.height}, {path.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
