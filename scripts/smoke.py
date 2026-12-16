"""Exercise the built portfolio and its demos."""
from argparse import ArgumentParser
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from os import environ
from pathlib import Path
from threading import Thread
from urllib.parse import urljoin, urlsplit

from playwright.sync_api import expect, sync_playwright


@contextmanager
def preview(url, base_path="/"):
    if url:
        yield url.rstrip("/") + "/"
        return

    class StaticPreview(SimpleHTTPRequestHandler):
        def translate_path(self, path):
            # Keep the URL prefix visible to the browser while serving dist/.
            return super().translate_path("/" + path[len(base_path):])

        def do_GET(self):
            if not urlsplit(self.path).path.startswith(base_path):
                self.send_error(404)
                return
            super().do_GET()

        def log_message(self, *args):
            pass

        def copyfile(self, source, outputfile):
            # Browsers cancel in-flight image and font requests during navigation.
            try:
                super().copyfile(source, outputfile)
            except (BrokenPipeError, ConnectionResetError):
                pass

    dist = Path(__file__).resolve().parents[1] / "dist"
    if not (dist / "index.html").exists():
        raise SystemExit("Run npm run build first.")
    handler = partial(StaticPreview, directory=str(dist))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}{base_path}"
        finally:
            server.shutdown()
            thread.join()


def open_page(page, url):
    faults = []
    page.on("pageerror", lambda error: faults.append(str(error)))
    page.on("console", lambda msg: faults.append(msg.text) if msg.type == "error"
            and msg.text.startswith("[sutra]") else None)
    page.on("response", lambda response: faults.append(f"{response.status}: {response.url}")
            if response.status >= 400 and urlsplit(response.url).netloc == urlsplit(url).netloc else None)
    assert page.goto(url, wait_until="networkidle").ok
    return faults


def scroll_to(page, selector, offset=105):
    page.locator(selector).evaluate("""(el, offset) => {
      scrollTo({top: scrollY + el.getBoundingClientRect().top - offset, behavior: 'instant'});
    }""", offset)


def assert_no_overflow(page):
    dimensions = page.evaluate("""() => ({
      actual: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      viewport: document.documentElement.clientWidth
    })""")
    assert dimensions["actual"] <= dimensions["viewport"] + 1, dimensions


def take(page, folder, name):
    if folder:
        page.screenshot(path=folder / f"{name}.png", scale="css")


def desktop(browser, url, folder):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
    faults = open_page(page, url)
    expect(page.get_by_role("heading", level=1)).to_contain_text("Mahammad")
    expect(page.locator(".hero-figure")).to_have_class("hero-figure has-3d", timeout=15000)
    take(page, folder, "desktop")
    scene = page.locator("[data-input]")
    scene.click()
    scene.press("ArrowLeft")
    page.locator("[data-reset]").click()
    page.evaluate("scrollTo({top: 550, behavior: 'instant'})")
    chip = page.get_by_role("button", name="Circuit board")
    chip.click()
    expect(chip).to_have_attribute("aria-pressed", "true")
    if folder:
        page.wait_for_timeout(320)
    take(page, folder, "scroll-pose")

    scroll_to(page, "#elking")
    stage = page.locator("[data-stage]")
    expect(stage.locator("[data-stage-count]")).to_have_text("01")
    expect(stage.locator("figure.is-current")).to_have_attribute("data-case-art", "elking")
    take(page, folder, "project-viewer")
    scene.click()
    expect(page.get_by_role("dialog")).to_have_accessible_name("ElKing Egypt")
    page.keyboard.press("Escape")
    scroll_to(page, "#sutra")
    expect(stage.locator("[data-stage-count]")).to_have_text("02")
    scroll_to(page, "#nova")
    expect(stage.locator("figure.is-current")).to_have_attribute("data-case-art", "nova")
    stage.get_by_role("link", name="Vanguard Studio").click()
    expect(page).to_have_url(url + "#vanguard")
    expect(stage.locator("[data-stage-count]")).to_have_text("04")
    expect(scene).to_have_accessible_name("Use the two physical arrow buttons on the monitor bezel, or focus the computer and press ← / →. A horizontal swipe also works; click the screen to enlarge.")
    scene.click()
    dialog = page.get_by_role("dialog")
    expect(dialog).to_be_visible()
    expect(dialog).to_have_accessible_name("Vanguard Studio / 01")
    expect(dialog.locator("img")).to_have_attribute("alt", "Vanguard Studio’s homepage showing a mint and white project workspace")
    dialog.locator("img").evaluate("img => img.decode()")
    page.keyboard.press("Escape")
    expect(dialog).not_to_be_visible()
    expect(scene).to_be_focused()
    notes = page.locator("#vanguard details")
    notes.locator("summary").click()
    expect(notes.get_by_text("Under the hood")).to_be_visible()
    page.locator("#vanguard").get_by_role("link", name="Open screenshot").last.click()
    expect(dialog).to_be_visible()
    dialog.get_by_role("button", name="Close preview").click()
    expect(dialog).not_to_be_visible()

    scroll_to(page, "#resume", 74)
    scene.click()
    expect(page.get_by_role("tab", name="Toolkit")).to_have_attribute("aria-selected", "true")
    page.get_by_role("tab", name="Profile").click()
    page.keyboard.press("ArrowRight")
    expect(page.get_by_role("tab", name="Toolkit")).to_have_attribute("aria-selected", "true")
    expect(page.get_by_role("tabpanel")).to_contain_text("Networking", ignore_case=True)
    page.keyboard.press("End")
    expect(page.get_by_role("tabpanel")).to_contain_text("Mansoura University")
    page.keyboard.press("Home")
    expect(page.get_by_role("tabpanel")).to_contain_text("Self-taught developer")
    take(page, folder, "resume")
    with page.expect_download() as event:
        page.locator("#resume").get_by_role("link", name="Download CV").click()
    assert event.value.suggested_filename == "Mahammad-Wael-CV.pdf"
    assert event.value.path().read_bytes().startswith(b"%PDF-")
    expect(page.locator(".email-link")).to_have_attribute("href", "mailto:mahammadwael2@gmail.com")
    expect(page.get_by_role("link", name="GitHub")).to_have_attribute("href", "https://github.com/MuhammadWae7")
    scroll_to(page, "#contact")
    expect(scene).to_have_accessible_name("Email Mahammad Wael")
    page.evaluate("scrollTo({top: 0, behavior: 'instant'})")
    expect(scene).to_have_accessible_name("Click to change expression. Drag or use the arrow keys to rotate. Home resets the view.")
    scroll_to(page, "#nova")
    expect(stage.locator("[data-stage-count]")).to_have_text("03")
    page.emulate_media(reduced_motion="reduce")
    expect(page.locator(".hero-canvas canvas")).to_have_count(0)
    expect(page.locator("#nova h3")).to_be_in_viewport(ratio=1)
    assert_no_overflow(page)
    assert not faults, faults
    page.close()
    print("Chromium desktop: WebGL, scroll, project index, screenshots, résumé keyboard controls and PDF")


def themes(browser, url):
    page = browser.new_page(color_scheme="dark", reduced_motion="reduce")
    faults = open_page(page, url)
    switch = page.locator("[data-theme-switch]")
    hero = page.locator(".hero")

    def check_palette(dark):
        expect(switch).to_have_attribute("aria-pressed", "true" if dark else "false")
        expect(hero).to_have_css("color-scheme", "dark" if dark else "light")
        for selector, prop in (("h1 span", "color"), (".button-primary", "backgroundColor")):
            rgb = hero.locator(selector).evaluate(
                r"(el, prop) => getComputedStyle(el)[prop].match(/\d+/g).map(Number)", prop)
            assert rgb[2] > max(rgb[:2]), (selector, rgb)

    check_palette(True)
    page.emulate_media(color_scheme="light")
    check_palette(False)
    switch.click()
    check_palette(True)
    page.reload()
    check_palette(True)
    page.locator(".locale-link").click()
    expect(page.locator("html")).to_have_attribute("lang", "ar")
    check_palette(True)
    assert not faults, faults
    page.close()
    print("Themes: system changes, blue accents and saved choice across reloads and languages")


def interrupt_theme(page, url):
    switch = page.locator("[data-theme-switch]")
    switch.click(click_count=3, delay=30)
    expect(switch).to_have_attribute("aria-pressed", "true")
    page.wait_for_function("!document.activeViewTransition", timeout=3000)
    switch.click()
    expect(switch).to_have_attribute("aria-pressed", "false")
    page.locator('[data-section-link="resume"]').click(force=True)
    expect(page).to_have_url(url + "#resume")
    expect(page.locator("#resume h2")).to_be_in_viewport()


def responsive(browser, playwright, url, folder):
    for name, options in (
        ("small-phone", {"viewport": {"width": 320, "height": 676}, "is_mobile": True, "has_touch": True}),
        ("iphone", dict(playwright.devices["iPhone 13"])),
        ("android", dict(playwright.devices["Pixel 7"])),
        ("tablet", {"viewport": {"width": 768, "height": 1024}, "has_touch": True}),
        ("phone-landscape", {"viewport": {"width": 844, "height": 390}, "is_mobile": True, "has_touch": True}),
        ("short-desktop", {"viewport": {"width": 1100, "height": 620}}),
    ):
        page = browser.new_page(**options, reduced_motion="reduce")
        faults = open_page(page, url)
        expect(page.locator(".hero-poster")).to_be_visible()
        expect(page.locator(".hero-poster")).to_have_js_property("complete", True)
        expect(page.locator(".hero-canvas canvas")).to_have_count(0)
        assert_no_overflow(page)
        for selector in ("#work", "#resume", "#contact"):
            scroll_to(page, selector, 61)
            assert_no_overflow(page)
        expect(page.locator("#elking .inline-art")).to_be_visible()
        page.locator("#sutra .inline-art a").click()
        expect(page.get_by_role("dialog")).to_be_visible()
        page.get_by_role("button", name="Close preview").click()
        if name == "iphone":
            page.evaluate("scrollTo(0,0)")
            take(page, folder, "mobile")
            scroll_to(page, "#elking", 65)
            take(page, folder, "mobile-project")
        page.locator(".locale-link").click()
        expect(page.locator("html")).to_have_attribute("lang", "ar")
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
        assert_no_overflow(page)
        for selector in ("#work", "#resume", "#contact"):
            scroll_to(page, selector, 61)
            assert_no_overflow(page)
        if name == "iphone":
            page.evaluate("scrollTo(0,0)")
            take(page, folder, "mobile-arabic")
        assert not faults, faults
        page.close()
        print(f"Responsive layout: {name}, English and Arabic")


def fallbacks(browser, url):
    page = browser.new_page(reduced_motion="reduce", java_script_enabled=False)
    assert page.goto(url, wait_until="networkidle").ok
    expect(page.get_by_role("heading", name="Mansoura University")).to_be_visible()
    expect(page.locator("#elking .inline-art")).to_be_visible()
    page.locator("#elking summary").click()
    expect(page.get_by_text("What I worked on")).to_be_visible()
    pdf = page.request.get(urljoin(url, "media/Mahammad-Wael-CV.pdf"))
    assert pdf.ok and pdf.body().startswith(b"%PDF-")
    page.close()


def engine_smoke(browser, name, url):
    page = browser.new_page(viewport={"width": 1280, "height": 800}, reduced_motion="reduce")
    faults = open_page(page, url)
    expect(page.locator(".hero-poster")).to_be_visible()
    expect(page.locator(".hero-poster")).to_have_js_property("complete", True)
    expect(page.locator(".hero-canvas canvas")).to_have_count(0)
    expect(page.get_by_role("heading", name="Selected work.")).to_be_visible()
    page.locator("#nova .inline-art [data-preview]").click()
    expect(page.get_by_role("dialog")).to_be_visible()
    page.locator("[data-close]").click()
    expect(page.get_by_role("dialog")).not_to_be_visible()
    page.get_by_role("tab", name="Education").click()
    expect(page.get_by_role("tabpanel")).to_contain_text("Mansoura University")
    assert_no_overflow(page)
    assert not faults, faults
    page.close()
    print(f"{name}: project previews, résumé and reduced motion")


def touch_scene(browser, playwright, url):
    for locale in ("", "ar/"):
        with browser.new_context(**playwright.devices["Pixel 7"], reduced_motion="no-preference") as context:
            page = context.new_page()
            faults = open_page(page, urljoin(url, locale))
            start = page.locator('[data-start-scene]')
            expect(start).to_be_visible()
            expect(page.locator('.hero-canvas canvas')).to_have_count(0)
            assert not page.evaluate(r"""() => performance.getEntriesByType('resource')
                .some(r => /\/(scene|three-core|three-webgl)-/.test(r.name))""")
            start.click()
            expect(page.locator('.hero-figure')).to_have_class('hero-figure has-3d', timeout=15000)
            expect(start).not_to_be_visible()
            scroll_to(page, '#sutra', 300)
            expect(page.locator('[data-input]')).to_have_accessible_name(
                'تكبير المعاينة' if locale else 'Enlarge preview')
            page.locator('[data-input]').click()
            expect(page.get_by_role('dialog')).to_have_accessible_name('Sutra')
            page.keyboard.press('Escape')
            assert_no_overflow(page)
            page.emulate_media(reduced_motion='reduce')
            expect(page.locator('.hero-canvas canvas')).to_have_count(0)
            expect(start).not_to_be_visible()
            assert not faults, faults
    print('Touch devices: inexpensive startup, explicit 3D activation, docked previews and reduced motion')


def store_regressions(browser, url):
    store = urljoin(url, 'demos/sutra/index.html')
    with browser.new_context(viewport={"width": 1280, "height": 900}, reduced_motion='reduce') as context:
        context.route('https://**', lambda route: route.abort()
                      if urlsplit(route.request.url).netloc != urlsplit(url).netloc else route.continue_())
        page = context.new_page()
        faults = open_page(page, store + '#/shop')
        card = page.locator('.pcard').first
        quick = card.locator('.qa__btn')
        quick.click()
        card.locator('.qa__size').first.focus()
        page.keyboard.press('Escape')
        expect(quick).to_be_focused()
        quick.click()
        card.locator('.qa__size').first.click()
        expect(quick).to_be_focused()
        page.locator('.cart-btn').click()
        page.get_by_role('dialog').get_by_role('link', name='Checkout').click()
        page.locator('#coName').fill('Keep this name')

        admin = context.new_page()
        admin_faults = open_page(admin, store + '#/admin/products')
        admin.get_by_role('button', name='Sign in as demo admin').click()
        expect(admin.locator('#admQ')).to_be_visible()
        admin.locator('[data-row="p01"] [data-admin="sel"]').click()
        admin.locator('[data-admin="bulk-price"][data-pct="10"]').click()
        expect(admin.locator('#admQ')).to_be_focused()
        expect(page.locator('#coName')).to_have_value('Keep this name')
        expect(page.locator('#payBtn')).to_contain_text('$208')
        # User records can change in another tab while an admin screen is open.
        page.evaluate("localStorage.removeItem('sutra_users_v1')")
        expect(admin.get_by_role('heading', level=1)).to_have_text('Admin sign-in')

        for key in ('catalog', 'orders', 'users', 'activity', 'cart'):
            page.evaluate("key => localStorage.setItem('sutra_' + key + '_v1', '[null,{}]')", key)
        page.goto(store + '#/shop', wait_until='networkidle')
        page.reload(wait_until='networkidle')
        expect(page.locator('#resultCount')).to_have_text('17 styles')
        expect(page.locator('.pcard')).to_have_count(17)
        assert not faults + admin_faults, faults + admin_faults
    print('Store regressions: keyboard focus, bulk edits, checkout updates, stale sessions and corrupt storage')


def demos(browser, url):
    # Exercise the local demos without depending on third-party image/font hosts.
    with browser.new_context(viewport={"width": 320, "height": 710}, reduced_motion="reduce") as context:
        context.route("https://**", lambda route: route.abort()
                      if urlsplit(route.request.url).netloc != urlsplit(url).netloc else route.continue_())
        page = context.new_page()
        elking = urljoin(url, "demos/elking/index.html")
        faults = open_page(page, elking)
        menu = page.locator("#menu-toggle")
        menu.press("Enter")
        expect(page.locator("#primary-nav a").first).to_be_focused()
        page.keyboard.press("Escape")
        expect(menu).to_be_focused()
        page.locator("#language-toggle").click()
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
        assert_no_overflow(page)
        page.locator(".button-submit").click()
        expect(page.locator("#company")).to_be_focused()
        for field in ("company", "contact-name", "origin", "destination"):
            page.locator("#" + field).fill("Example")
        page.locator("#email").fill("demo@example.org")
        page.locator("#cargo-type").select_option("general")
        page.locator("#consent").check()
        page.locator(".button-submit").click()
        expect(page.locator("#form-status")).to_contain_text("لم يتم إرسال الطلب")
        expect(page).to_have_url(elking)
        print("ElKing: keyboard menu, Arabic layout and demo quote")

        store = urljoin(url, "demos/sutra/index.html")
        page.goto(store + "#/shop?cat=accessories", wait_until="networkidle")
        expect(page.get_by_role("dialog")).to_have_count(0)
        page.locator(".filter-btn").click()
        sheet = page.get_by_role("dialog", name="Filters")
        sheet.get_by_text("Clear all filters").click()
        sheet.get_by_text("Show results").click()
        expect(page).to_have_url(store + "#/shop")
        expect(page.locator("#resultCount")).to_have_text("17 styles")
        page.locator('.pcard__name[href="#/product/p16"]').click()
        page.locator('[data-action="pdp-add"]').click()
        cart = page.get_by_role("dialog", name="Shopping bag")
        expect(cart.locator(".cart-drawer__sum--tot")).to_contain_text("$50")
        cart.get_by_role("link", name="Checkout").click()
        expect(page.locator("#payBtn")).to_contain_text("$50")
        assert_no_overflow(page)
        for name, value in {
            "email": "shopper@example.org", "name": "Demo Shopper",
            "line1": "1 Example Street", "city": "Berlin", "zip": "10115",
            "card": "4242424242424242", "exp": "1299", "cvc": "123",
        }.items():
            page.locator(f'#checkoutForm [name="{name}"]').fill(value)
        page.locator("#coCountry").select_option(label="Germany")
        page.locator("#payBtn").click()
        expect(page.locator(".confirm .co__tot--big")).to_contain_text("$50")
        assert_no_overflow(page)

        console = context.new_page()
        admin_faults = open_page(console, store + "#/admin/orders")
        console.get_by_role("button", name="Sign in as demo admin").click()
        status = console.locator('[data-admin-input="order-status"]').first
        status.select_option("shipped")
        expect(console.locator("h1")).to_have_text("Orders")
        expect(page.locator(".steps .is-done")).to_have_count(3)
        assert_no_overflow(console)
        console.get_by_role("link", name="Products").click()
        console.locator("#admQ").fill("Emberfield")
        expect(console.locator("[data-row]")).to_have_count(1)
        console.locator('[data-admin="sel"]').click()
        expect(console.locator(".bulkbar")).to_be_in_viewport()
        assert_no_overflow(console)
        assert not faults + admin_faults, faults + admin_faults
        print("Sutra: mobile filters, shipping, guest checkout, live order updates and product search")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("url", nargs="?", help="Preview URL (default: serve the local dist folder)")
    parser.add_argument("--screenshots", type=Path)
    parser.add_argument("--browsers", default="chromium,firefox,webkit")
    parser.add_argument("--base-path", default="/", help="Serve dist under this URL prefix")
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)

    base_path = '/' + args.base_path.strip('/') + '/' if args.base_path.strip('/') else '/'
    with preview(args.url, base_path) as url, sync_playwright() as playwright:
        for name in args.browsers.split(","):
            if name == "chromium":
                launch = {"args": ["--enable-webgl", "--enable-unsafe-swiftshader"]}
                if path := environ.get("PORTFOLIO_CHROMIUM_PATH"):
                    launch["executable_path"] = path
                with playwright.chromium.launch(**launch) as browser:
                    themes(browser, url)
                    desktop(browser, url, args.screenshots)
                    responsive(browser, playwright, url, args.screenshots)
                    fallbacks(browser, url)
                    demos(browser, url)
                    touch_scene(browser, playwright, url)
                    store_regressions(browser, url)
                launch["args"] = ["--disable-webgl"]
                with playwright.chromium.launch(**launch) as browser:
                    page = browser.new_page(viewport={"width": 1280, "height": 800},
                                            color_scheme="light", reduced_motion="no-preference")
                    faults = open_page(page, url)
                    expect(page.locator(".hero-poster")).to_be_visible()
                    expect(page.locator(".hero-canvas canvas")).to_have_count(0)
                    assert page.locator(".hero-poster").evaluate("img => img.naturalWidth > 0")
                    interrupt_theme(page, url)
                    assert not page.evaluate(r"""() => performance.getEntriesByType('resource')
                        .some(r => /\/(scene|three-core|three-webgl)-/.test(r.name))""")
                    assert not faults, faults
                    print("Fallbacks: WebGL disabled and JavaScript disabled")
            else:
                browser_type = getattr(playwright, name)
                with browser_type.launch(executable_path=environ.get(f"PORTFOLIO_{name.upper()}_PATH")) as browser:
                    engine_smoke(browser, name, url)


if __name__ == "__main__":
    main()
