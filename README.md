# Mahammad Wael — Developer portfolio

A bilingual portfolio built as a digital workbench. A single Three.js computer follows the visitor through the portfolio. Drag to rotate, click the face to change expressions, and scroll to take it apart. Select a component to inspect it. In the gallery, click the CRT to enlarge the current screenshot. Further down, the computer cycles résumé tabs and opens a new email at the contact section. Sound starts muted. Arrow keys rotate the model, Home resets it, and Enter activates the screen.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. The Arabic edition is at `/ar/`.

```sh
npm run verify
npm run preview
```

`npm run verify` checks TypeScript and the JavaScript syntax (including the unbundled demos), runs the store, persistence and page-generation regression tests, and builds both languages. Run `npm test` for just the regression tests.

Deploy the contents of `dist/` to a static host. The main portfolio is self-contained. The bundled demos use Google Fonts and Pexels images. The built pages support subdirectory hosting and need directory indexes for the Arabic route. Cache hashed files in `assets/` long term and revalidate HTML, demo files and `media/` on each release.

Set `VITE_SITE_URL` to your public URL, including any subdirectory, before building to generate absolute canonical and reciprocal language links. For example: `VITE_SITE_URL=https://example.com/portfolio/ npm run build`. Without a public URL, the site keeps its language navigation and omits domain-dependent metadata. See [.env.example](.env.example) for optional settings; Vite variables are public build inputs.

ElKing and Sutra include browser demos in `public/demos/`. In development, the NOVA and Vanguard links use the existing demo services from the neighboring [portfolio checkout](../axiom-portfolio-2/docs/server-demos.md) on port 4174. A public build shows screenshots for those two projects until you supply hosted demo URLs through `VITE_NOVA_DEMO_URL` and `VITE_VANGUARD_DEMO_URL` at build time.

## Edit the portfolio

- Edit the bilingual copy, project notes, image labels, and contact links in [src/content.mjs](src/content.mjs).
- Replace the PDF in `public/media/Mahammad-Wael-CV.pdf` to update both download buttons.
- Edit the model in [src/machine.ts](src/machine.ts), CRT artwork in [src/display.ts](src/display.ts), animation in [src/scene.ts](src/scene.ts), and scroll positions in [src/main.ts](src/main.ts). To regenerate the static poster, start the development server and run `python scripts/render_poster.py`. This optional script uses Pillow and Playwright with Chromium.
- See the [reference notes](docs/references.md) for the bookmark review and asset credits.

Both languages are generated as HTML at build time. The main content, project disclosures, and PDF work without JavaScript. On touch devices, the poster appears first and a labeled button starts the interactive computer. Desktop devices start it automatically. When reduced motion is enabled, WebGL is unavailable, or the device requests data saving, the site uses a rendered image of the computer and regular project previews. On narrow or short screens the live computer docks below the navigation. Rendering pauses in hidden tabs and settles between interactions and blinks.

## Browser checks

After building, run the browser checks in a Python virtual environment. The script serves `dist/` on a temporary local port and stops the server when it finishes.

```sh
python -m pip install -r scripts/requirements.txt
python -m playwright install chromium firefox webkit
python scripts/smoke.py
python scripts/smoke.py --browsers chromium --base-path /portfolio/
```

Pass a preview URL as the first argument to test a separate static server, including a subdirectory. Use `--browsers chromium` for the full Chromium flow or `--screenshots PATH` to capture the main layouts. Chromium uses software WebGL and exercises the two local demos with third-party requests blocked. Firefox and WebKit check reduced motion, previews and résumé controls.

[GitHub Actions](.github/workflows/verify.yml) runs the source checks, regression tests, production build and browser checks at the root and under a subdirectory on pushes and pull requests. Superseded runs on the same branch are cancelled.

Sutra is a browser-only demo: its accounts, admin flag, prices and stock are editable local state. It validates saved records for reliable rendering; real authentication, payment processing and concurrent inventory transactions require a server. Use sample details in both demos.

The [project audit](docs/audit-2026-12-15.md) records the review scope, fixes, measurements and verification.
