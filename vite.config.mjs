import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import { renderPage } from './src/site.mjs';

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_');
  let siteUrl;
  if (env.VITE_SITE_URL) {
    const url = new URL(env.VITE_SITE_URL);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
      throw new Error('VITE_SITE_URL must be an HTTP(S) site URL without credentials, query or fragment');
    }
    if (!url.pathname.endsWith('/')) url.pathname += '/';
    siteUrl = url.href;
  }
  const demos = {};
  for (const key of ['nova', 'vanguard']) {
    const configured = env[`VITE_${key.toUpperCase()}_DEMO_URL`];
    if (configured) {
      const url = new URL(configured);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error(`Invalid demo URL for ${key}`);
      demos[key] = { url: url.href };
    } else if (command === 'serve' && !isPreview) {
      demos[key] = { url: `http://${key}.localhost:4174/`, local: true };
    }
  }
  return {
    base: './',
    plugins: [{
      name: 'portfolio-documents',
      transformIndexHtml: {
        order: 'pre',
        handler(_, context) {
          return renderPage(context.filename.replaceAll('\\', '/').endsWith('/ar/index.html') ? 'ar' : 'en', demos, siteUrl);
        },
      },
    }, {
      name: 'same-origin-startup',
      transformIndexHtml: {
        order: 'post',
        handler(html, { bundle }) {
          if (!bundle) return html;
          const [entry] = html.match(/<script type="module" crossorigin src="[^"]+"><\/script>/) ?? [];
          // The modules are same-origin. Start the optional UI after the HTML is readable in WebKit.
          return entry ? html.replace(entry, '').replace('</body>', `  ${entry.replace(' crossorigin', '')}\n</body>`) : html;
        },
      },
    }],
    build: {
      rolldownOptions: {
        output: {
          // Keep the optional engine cacheable across changes to the portfolio.
          codeSplitting: {
            groups: [
              { name: 'three-core', test: /\/three\/build\/three\.core\.js$/ },
              { name: 'three-webgl', test: /\/three\/build\/three\.module\.js$/, includeDependenciesRecursively: false },
            ],
          },
        },
        input: {
          en: resolve(import.meta.dirname, 'index.html'),
          ar: resolve(import.meta.dirname, 'ar/index.html'),
        },
      },
    },
  };
});
