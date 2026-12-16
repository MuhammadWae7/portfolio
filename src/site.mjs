import { contacts, copy, projects, themeColors } from './content.mjs';

const symbols = {
  mark: '<path d="M3 18V6l4.5 6L12 6v12l3-7 3 7 3-12" stroke-width="2"/>',
  monitor: '<rect x="3" y="4.5" width="18" height="13" rx="3"/><path d="m7 8 4 3-4 3m6 0h3M8 21h8"/>',
  moon: '<path d="M20.8 14A9.1 9.1 0 1 1 10 3.2 8.1 8.1 0 0 0 20.8 14Z"/><path d="M17 2v5m-2.5-2.5h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
  envelope: '<path class="envelope-letter" d="M8 13V6h8v7m-5-4h2"/><rect x="3" y="8" width="18" height="12" rx="2"/><path class="envelope-flap" d="m4 9 7 5.5a1.6 1.6 0 0 0 2 0L20 9"/>',
  next: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  github: '<path d="M9 21v-3c-3 .7-4-1-5-2m11 5v-3.6c0-1-.2-1.5-.7-2 3-.4 5.7-1.5 5.7-6 0-1.6-.5-2.9-1.5-3.8a5 5 0 0 0-.2-3.6s-1.3-.4-4 1.5a14 14 0 0 0-5 0C6.7 1.6 5.4 2 5.4 2a5.4 5.4 0 0 0-.1 3.6A5.2 5.2 0 0 0 4 9.4c0 4.5 2.7 5.6 5.7 6-.4.4-.7 1-.7 2.6"/>',
  linkedin: '<rect x="2" y="2" width="20" height="20" rx="4"/><path stroke-width="2.3" d="M7 10v7m0-10v.1m4 10V10m0 3.3c0-4.4 6-4.6 6 0V17"/>',
  terminal: '<path d="m4 5 7 7-7 7m8 0h9" stroke-width="2.8"/>',
  globe: '<circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="4" ry="9.2"/><path d="M3 12h18"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3z"/><path class="muted" d="m16 10 5 5m0-5-5 5"/><path class="playing" d="M16 9q3 3 0 6m3-9q6 6 0 12"/>',
  down: '<path d="M12 4v15m-5-5 5 5 5-5"/>',
  up: '<path d="M12 20V5m-5 5 5-5 5 5"/>',
  external: '<path d="M6 18 18 6M8 6h10v10"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/>',
  expand: '<path d="M15 5h4v4M9 19H5v-4m14 0v4h-4M5 9V5h4m10 0-5 5M5 19l5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  chevronPrev: '<path d="m15 6-6 6 6 6"/>',
  chevronNext: '<path d="m9 6 6 6-6 6"/>',
};
const svg = (name, css = '') => `<svg class="${css}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
const safe = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ids = ['work', 'resume', 'contact'];
const imageTag = (img, path, lang, sizes, thumbnail = false) => `<img src="${path}${img.file}-${thumbnail ? 240 : 480}.webp" ${thumbnail ? '' : `srcset="${path}${img.file}-480.webp 480w, ${path}${img.file}-800.webp 800w" sizes="${sizes}"`} width="${img.width}" height="${img.height}" alt="${safe(img.alt[lang === 'ar' ? 1 : 0])}" decoding="async" loading="lazy">`;

function plate(project, path, lang) {
  const [primary, secondary] = project.images;
  return `<figure class="case-art art-${project.key}" data-case-art="${project.key}">
    <div class="case-mat">
      <span class="mat-number" aria-hidden="true">${project.index}</span>
      <span class="mat-register register-a" aria-hidden="true"></span>
      <span class="mat-register register-b" aria-hidden="true"></span>
      <span class="mat-caption" dir="ltr" aria-hidden="true">MW / ${project.plate}</span>
      <div class="screen screen-main">
        <div class="screen-toolbar" aria-hidden="true"><i></i><i></i><i></i></div>
        ${imageTag(primary, path, lang, '(min-width: 1000px) 520px, 75vw')}
      </div>
      <div class="screen screen-back" aria-hidden="true">
        ${secondary ? imageTag(secondary, path, lang, '(min-width: 1000px) 280px, 40vw') : '<div class="elking-badge"><i></i><i></i><i></i><span>EK / 01</span></div>'}
      </div>
    </div>
  </figure>`;
}

function archive(path, lang, t, demos) {
  const first = projects[0];
  return `<section class="work section" id="work" aria-labelledby="work-title">
    <div class="frame">
      <div class="section-head">
        <div><p class="section-id"><bdi dir="ltr">01 /</bdi> ${t.workTag}</p><h2 id="work-title">${t.workTitle}</h2></div>
        <p class="section-intro">${t.workIntro}</p>
      </div>
      <div class="explorer" data-explorer>
        <aside class="stage" aria-label="${t.stageTitle}" data-stage>
          <div class="stage-top meta"><span><span class="stage-dot"></span>${t.stageTitle}</span><span class="stage-count" dir="ltr"><b data-stage-count>${first.index}</b><span> / ${String(projects.length).padStart(2, '0')}</span></span></div>
          <div class="stage-view" data-stage-view role="group" tabindex="0" aria-label="${t.screenshots}">
            <a class="icon-button stage-zoom" aria-label="${t.openPreview}" href="${path}${first.images[0].file}-800.webp" data-preview data-stage-preview data-title="${safe(first.name)}" data-alt="${safe(first.images[0].alt[lang === 'ar' ? 1 : 0])}">${svg('expand')}</a>
            <div class="shot-switcher stage-shots" data-stage-shots role="group" aria-label="${t.screenshots}" hidden>
              <button type="button" class="shot-btn" data-shot-prev aria-label="${t.prevShot}">${svg('chevronPrev')}</button>
              <span class="shot-count meta" dir="ltr" data-shot-count>01 / 01</span>
              <button type="button" class="shot-btn" data-shot-next aria-label="${t.nextShot}">${svg('chevronNext')}</button>
            </div>
          </div>
          <div class="stage-bottom">
            <bdi data-stage-name dir="ltr">${first.name}</bdi>
            <div class="stage-controls">
              <nav class="stage-index" aria-label="${t.stageIndex}">
                ${projects.map(({ key, index, name }, i) => `<a href="#${key}" aria-label="${safe(name)}" ${i === 0 ? 'aria-current="true"' : ''} data-select="${key}">${index}</a>`).join('')}
              </nav>
            </div>
          </div>
        </aside>
        <div class="entries">
          ${projects.map((project) => {
            const { key, index, name, images, demo } = project;
            const { intro, type, status, notes, labels } = project[lang];
            const demoUrl = demo ? path.replace(/media\/$/, demo) : demos[key]?.url;
            const demoLabel = demos[key]?.local ? t.localDemo : t.openDemo;
            const shots = images.map((img, i) => ({
              file: `${path}${img.file}-800.webp`,
              src: `${path}${img.file}-480.webp`,
              srcset: `${path}${img.file}-480.webp 480w, ${path}${img.file}-800.webp 800w`,
              alt: img.alt[lang === 'ar' ? 1 : 0],
              title: `${name} / 0${i + 1}`,
            }));
            return `<article class="case" id="${key}" data-case="${key}" data-file="${path}${images[0].file}-800.webp" data-alt="${safe(images[0].alt[lang === 'ar' ? 1 : 0])}" data-shots="${safe(JSON.stringify(shots))}" data-name="${safe(name)}" data-index="${index}" aria-labelledby="${key}-title">
              <div class="case-body">
                <div class="case-meta meta"><span class="case-id" dir="ltr">${index} /</span><span>${type}</span></div>
                <h3 id="${key}-title"><bdi dir="ltr">${name}</bdi></h3>
                <p class="case-intro">${intro}</p>
                <div class="case-meta-row">
                  <p class="case-state"><span></span>${status}</p>
                  <ul class="project-tags">${labels.map(label => `<li>${label}</li>`).join('')}</ul>
                </div>
                <div class="inline-art">
                  ${plate(project, path, lang)}
                  <a class="icon-button stage-zoom" aria-label="${t.openPreview}" href="${path}${images[0].file}-800.webp" data-preview data-project="${key}" data-title="${safe(name)}" data-alt="${safe(images[0].alt[lang === 'ar' ? 1 : 0])}">${svg('expand')}</a>
                </div>
                <div class="project-actions">
                  ${demoUrl ? `<a class="button button-primary action-feedback" href="${safe(demoUrl)}" target="_blank" rel="noopener" aria-label="${demoLabel} · ${safe(name)}">${demoLabel}${svg('external')}</a>` : `<span class="demo-unavailable">${t.demoUnavailable}</span>`}
                  <div class="project-images" role="group" aria-label="${t.screenshots}">
                    ${images.map((img, i) => {
                      const alt = safe(img.alt[lang === 'ar' ? 1 : 0]);
                      return `<a href="${path}${img.file}-800.webp" data-preview data-project="${key}" data-shot="${i}" data-title="${safe(name)} / 0${i + 1}" data-alt="${alt}" aria-label="${t.openImage} · ${alt}">${imageTag(img, path, lang, '96px', true)}${svg('expand')}</a>`;
                    }).join('')}
                  </div>
                </div>
                <details class="project-notes">
                  <summary><span>${t.notes}</span>${svg('plus')}</summary>
                  <div class="notes-panel"><div class="notes-content">
                    ${notes.map(([label, text]) => `<p><strong>${label}</strong>${text}</p>`).join('')}
                  </div></div>
                </details>
              </div>
            </article>`;
          }).join('')}
        </div>
      </div>
    </div>
  </section>`;
}

function resume(path, t) {
  return `<section class="resume section" id="resume" aria-labelledby="resume-title" data-resume>
    <div class="frame resume-grid">
      <div class="resume-copy">
        <p class="section-id"><bdi dir="ltr">02 /</bdi> ${t.resumeTag}</p>
        <h2 id="resume-title">${t.resumeTitle}</h2>
        <p>${t.resumeIntro}</p>
        <a class="button button-paper action-feedback" href="${path}Mahammad-Wael-CV.pdf" download="Mahammad-Wael-CV.pdf">${t.download}${svg('download')}</a>
        <span class="resume-file meta">${t.resumePDF}</span>
      </div>
      <div class="dossier-wrap" data-dossier>
        <div class="paper-layer paper-low" aria-hidden="true"></div>
        <div class="paper-layer paper-mid" aria-hidden="true"></div>
        <div class="dossier">
          <div class="dossier-top">
            <div class="dossier-mark">${svg('mark')}</div>
            <div><p>${t.displayName}</p><span class="meta">${t.resumeDoc}</span></div>
            <span class="dossier-ref meta" dir="ltr">${t.resumeRef}</span>
          </div>
          <div class="resume-tabs" data-tabs aria-label="${t.resumeTag}">
            ${t.resumeTabs.map(({id, label}) => `<button type="button" id="tab-${id}" data-tab="${id}">${label}</button>`).join('')}
          </div>
          <div class="resume-panes">
          ${t.resumeTabs.map(({id, heading, body, facts}) => `<section class="resume-pane" data-pane="${id}" id="pane-${id}">
            <h3>${heading}</h3>
            ${body ? `<p>${body}</p>` : ''}
            <dl>${facts.map(([label, text]) => `<div><dt>${label}</dt><dd>${text}</dd></div>`).join('')}</dl>
          </section>`).join('')}
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderPage(lang, demos = {}, siteUrl) {
  const ar = lang === 'ar';
  const t = copy[lang];
  const path = ar ? '../media/' : './media/';
  return `<!doctype html>
<html lang="${lang}" dir="${ar ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="${themeColors.light}" data-light="${themeColors.light}" data-dark="${themeColors.dark}">
  <script>
    (() => {
      let theme;
      try { theme = localStorage.getItem('mw-theme'); } catch {}
      if (theme !== 'light' && theme !== 'dark') theme = null;
      if (theme === 'dark' || (!theme && matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.dataset.theme = 'dark';
        const themeColor = document.querySelector('meta[name="theme-color"]');
        themeColor.content = themeColor.dataset.dark;
      }
    })();
  </script>
  <title>${safe(t.title)}</title>
  <meta name="description" content="${safe(t.description)}">
  <meta property="og:title" content="${safe(t.title)}">
  <meta property="og:description" content="${safe(t.description)}">
  <meta property="og:type" content="website">
  ${siteUrl ? `<link rel="canonical" href="${safe(new URL(ar ? 'ar/' : './', siteUrl).href)}">
  <meta property="og:url" content="${safe(new URL(ar ? 'ar/' : './', siteUrl).href)}">
  <meta property="og:image" content="${safe(new URL('media/assembly-1080.webp', siteUrl).href)}">
  <meta property="og:image:width" content="1080">
  <meta property="og:image:height" content="990">
  <meta property="og:image:alt" content="${safe(t.heroAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="alternate" hreflang="en" href="${safe(siteUrl)}">
  <link rel="alternate" hreflang="ar" href="${safe(new URL('ar/', siteUrl).href)}">
  <link rel="alternate" hreflang="x-default" href="${safe(siteUrl)}">` : ''}
  <meta property="og:locale" content="${ar ? 'ar_EG' : 'en_US'}">
  <meta property="og:locale:alternate" content="${ar ? 'en_US' : 'ar_EG'}">
  <link rel="icon" href="${path}favicon.svg" type="image/svg+xml" sizes="any">
  <link rel="stylesheet" href="/src/styles.css">
  ${ar ? '<link rel="stylesheet" href="/src/arabic.css">' : ''}
  <script type="module" src="/src/main.ts"></script>
</head>
<body>
  <a href="#content" class="skip">${t.skip}</a>
  <header class="topbar">
    <div class="frame topbar-inner">
      <a class="brand" href="#top" aria-label="MW. · ${t.backToTop}">
        <svg class="wordmark" viewBox="0 0 72 32" fill="none" aria-hidden="true">
          <path d="M5 25V7l13 15L31 7v18l10-14 10 14L62 7" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="66" cy="25" r="3" fill="var(--blue)"/>
        </svg>
      </a>
      <nav class="primary-nav" aria-label="${ar ? 'التنقل الرئيسي' : 'Main navigation'}">
        ${t.nav.map((name, i) => `<a href="#${ids[i]}" data-section-link="${ids[i]}">${name}</a>`).join('')}
      </nav>
      <div class="topbar-actions">
        <button class="theme-switch" data-theme-switch hidden aria-label="${ar ? 'الوضع الداكن' : 'Dark mode'}">
          ${svg('moon')}${svg('sun')}
        </button>
        <a class="locale-link" lang="${ar ? 'en' : 'ar'}" href="${ar ? '../' : './ar/'}" aria-label="${t.alternateLabel}">${svg('globe')}${t.alternate}</a>
        <a class="hello" href="#contact">${t.emailAction}${svg('external')}</a>
      </div>
    </div>
    <span class="reading-progress" data-progress aria-hidden="true"></span>
  </header>
  <main id="content" tabindex="-1">
    <section class="hero" id="top" data-hero aria-labelledby="hero-title">
      <div class="frame hero-frame">
        <div class="hero-core">
          <div class="hero-copy">
            <p class="hero-role">${svg('terminal')}${t.role}</p>
            <h1 id="hero-title">${t.name[0]}<br>${t.name[1]}<span>.</span></h1>
            <p class="hero-text">${t.heroText}</p>
            <div class="hero-actions">
              <a class="button button-primary action-feedback" href="#work">${t.explore}${svg('down')}</a>
              <a class="text-action action-feedback" href="${path}Mahammad-Wael-CV.pdf" download="Mahammad-Wael-CV.pdf">${svg('download')}${t.download}</a>
            </div>
          </div>
          <div class="parts" data-parts hidden>
            <p class="hero-role">${svg('terminal')} MW–01</p>
            <h2>${ar ? 'داخل الجهاز' : 'Under the hood.'}</h2>
            <div class="part-list">
              ${(ar ? ['الشاشة','اللوحة','الهيكل'] : ['Display','Circuit board','Shell']).map((name,i)=>`<button data-part="${i}" aria-pressed="false">${name}</button>`).join('')}
            </div>
          </div>
          <div class="machine-space">
          <figure class="hero-figure" data-hero-figure data-view="home">
            <div class="hero-visual" data-hero-visual>
              <img class="hero-poster" data-poster src="${path}assembly-640.webp" srcset="${path}assembly-640.webp 640w, ${path}assembly-800.webp 800w, ${path}assembly-1080.webp 1080w" sizes="(max-width: 760px) 95vw, (max-width: 1450px) 49vw, 700px" width="1080" height="990" alt="${t.heroAlt}" fetchpriority="high">
              <div class="hero-canvas" data-canvas aria-hidden="true"></div>
              <button class="scene-input" data-input aria-label="${t.controls}" data-home="${t.controls}" data-work="${t.screenShotsHint}" data-contact="${t.emailLabel}" data-resume="${ar ? 'التبويب التالي' : 'Next résumé tab'}"></button>
              <span class="scene-hint" aria-hidden="true">${svg('expand','zoom')}${svg('next','next')}${svg('mail','mail')}</span>
              <span class="drag-hint" aria-hidden="true">${t.drag}
                <svg viewBox="0 0 84 60" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M78 3C68 36 33 46 31 30S77 37 6 54m10-13L5 54l17 3"/>
                </svg>
              </span>
            </div>
            <button type="button" class="button scene-start" data-start-scene hidden data-start="${ar ? 'تشغيل الحاسوب التفاعلي' : 'Start interactive computer'}" data-loading="${ar ? 'جارٍ تشغيل الحاسوب…' : 'Starting computer…'}" data-unavailable="${ar ? 'العرض التفاعلي غير متاح' : 'Interactive view unavailable'}"></button>
            <figcaption class="scene-controls">
              <button data-sound aria-pressed="false">${svg('sound')}${t.sound}</button>
              <button data-reset>${svg('reset')}${t.reset}</button>
            </figcaption>
          </figure>
          </div>
          <a href="#work" class="scroll-link meta">${svg('down')}${t.scroll}</a>
        </div>
      </div>
    </section>
    ${archive(path, lang, t, demos)}
    ${resume(path, t)}
    <section class="contact grid-surface section" id="contact" aria-labelledby="contact-title">
      <div class="frame">
        <p class="section-id"><bdi dir="ltr">03 /</bdi> ${t.contactTag}</p>
        <div class="contact-row">
          <h2 id="contact-title">${t.contactTitle[0]}<br>${t.contactTitle[1]}</h2>
          <a class="email-link action-feedback" href="mailto:${contacts.email}" aria-label="${t.emailLabel}" title="${t.emailLabel}">${svg('envelope')}</a>
        </div>
        <div class="contact-details">
          <div class="contact-address">
            <p>${t.contactPrompt}</p>
            <nav class="socials" aria-label="${ar ? 'روابط التواصل' : 'Contact links'}">
              <a class="email-pill action-feedback" href="mailto:${contacts.email}" aria-label="${t.emailLabel}">${svg('mail')}<bdi>${t.emailButton}</bdi>${svg('external')}</a>
              <a class="action-feedback" href="${contacts.github}" target="_blank" rel="noopener noreferrer">${svg('github','network')}<bdi dir="ltr">GitHub</bdi>${svg('external')}</a>
              <a class="action-feedback" href="${contacts.linkedin}" target="_blank" rel="noopener noreferrer">${svg('linkedin','network')}<bdi dir="ltr">LinkedIn</bdi>${svg('external')}</a>
            </nav>
          </div>
        </div>
      </div>
    </section>
  </main>
  <footer class="site-footer">
    <div class="frame footer-inner"><span class="footer-name">${svg('monitor', 'footer-mark')}${t.displayName}</span><a href="#top" class="back-top">${t.backToTop}${svg('up')}</a></div>
  </footer>
  <dialog class="preview-dialog" data-dialog aria-labelledby="preview-title">
    <div class="dialog-top"><bdi id="preview-title" dir="ltr" data-preview-title></bdi><button type="button" class="icon-button" data-close aria-label="${t.close}" autofocus>${svg('close')}</button></div>
    <img class="dialog-image" data-preview-image alt="">
    <div class="dialog-footer">
      <div class="shot-switcher dialog-shots" data-dialog-shots role="group" aria-label="${t.screenshots}" hidden>
        <button type="button" class="shot-btn" data-shot-prev aria-label="${t.prevShot}">${svg('chevronPrev')}</button>
        <span class="shot-count meta" dir="ltr" data-dialog-shot-count>01 / 02</span>
        <button type="button" class="shot-btn" data-shot-next aria-label="${t.nextShot}">${svg('chevronNext')}</button>
      </div>
      <a class="text-action" data-full-image href="${path}${projects[0].images[0].file}-800.webp" target="_blank" rel="noopener">${t.save}${svg('external')}</a>
    </div>
  </dialog>
</body>
</html>`;
}
