export function mountControls() {
  const root = document.documentElement;
  const toggle = document.querySelector<HTMLButtonElement>('[data-theme-switch]')!;
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const system = matchMedia('(prefers-color-scheme: dark)');
  toggle.hidden = false;
  toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  let preference: string | null = null;
  try { preference = localStorage.getItem('mw-theme'); } catch { /* Private storage */ }
  if (preference !== 'light' && preference !== 'dark') preference = null;

  const apply = (dark: boolean) => {
    root.dataset.theme = dark ? 'dark' : 'light';
    toggle.setAttribute('aria-pressed', String(dark));
    themeColor.content = (dark ? themeColor.dataset.dark : themeColor.dataset.light)!;
  };
  system.addEventListener('change', ({matches}) => {
    if (!preference) fadeTo(matches);
  });

  let fadeTimer = 0;
  function fadeTo(dark: boolean) {
    clearTimeout(fadeTimer);
    if (!reduced.matches) {
      root.classList.add('theme-fade');
      fadeTimer = window.setTimeout(() => root.classList.remove('theme-fade'), 260);
    }
    apply(dark);
  }

  let revealing = false;
  function finishReveal() {
    if (revealing) root.classList.add('skip-reveal');
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) finishReveal();
  });
  // While the old frame is being captured, Chromium can target <html> on a double click.
  root.addEventListener('click', event => {
    if (!revealing || event.target !== root) return;
    const box = toggle.getBoundingClientRect();
    if (event.clientX >= box.left && event.clientX <= box.right &&
        event.clientY >= box.top && event.clientY <= box.bottom) toggle.click();
  });
  toggle.addEventListener('click', async () => {
    const dark = (preference ?? root.dataset.theme) !== 'dark';
    preference = dark ? 'dark' : 'light';
    try { localStorage.setItem('mw-theme', preference); } catch { /* Private storage */ }
    if (reduced.matches || revealing) {
      finishReveal();
      apply(dark);
      return;
    }
    if (!document.startViewTransition || !CSS.registerProperty) {
      fadeTo(dark);
      return;
    }
    // Capture only the outgoing page so links and controls stay live during the reveal.
    const box = toggle.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
    root.style.setProperty('--switch-origin', `${x}px ${y}px`);
    root.style.setProperty('--switch-radius', `${Math.ceil(radius)}px`);
    revealing = true;
    try {
      const transition = document.startViewTransition(() => {
        root.classList.add('switching');
        apply(preference === 'dark');
      });
      window.addEventListener('scroll', finishReveal, {once: true});
      await transition.finished;
    } catch {
      // startViewTransition can reject when the document is not fully active.
      apply(preference === 'dark');
    } finally {
      revealing = false;
      window.removeEventListener('scroll', finishReveal);
      root.classList.remove('switching', 'skip-reveal');
    }
  });

  const email = document.querySelector<HTMLAnchorElement>('.email-link')!;
  let envelopeTimer = 0;
  email.addEventListener('click', () => {
    if (reduced.matches) return;
    email.classList.add('envelope-open');
    clearTimeout(envelopeTimer);
    envelopeTimer = window.setTimeout(() => email.classList.remove('envelope-open'), 430);
  });

  for (const details of document.querySelectorAll<HTMLDetailsElement>('.project-notes')) {
    const summary = details.querySelector('summary')!;
    const panel = details.querySelector<HTMLElement>('.notes-panel')!;
    let animation: Animation | undefined;
    let opening = details.open;
    const settle = () => {
      animation?.cancel();
      details.open = opening;
      panel.inert = false;
      details.removeAttribute('data-notes-motion');
      animation = undefined;
    };
    reduced.addEventListener('change', () => {
      if (reduced.matches && animation) settle();
    });
    summary.addEventListener('click', event => {
      if (event.defaultPrevented || reduced.matches) return;
      event.preventDefault();
      const start = details.open ? panel.getBoundingClientRect().height : 0;
      const opacity = details.open ? getComputedStyle(panel).opacity : '0';
      opening = animation ? !opening : !details.open;
      animation?.cancel();
      details.open = true;
      panel.inert = !opening;
      details.dataset.notesMotion = opening ? 'opening' : 'closing';
      const end = opening ? panel.scrollHeight : 0;
      animation = panel.animate([
        { height: `${start}px`, opacity },
        { height: `${end}px`, opacity: opening ? 1 : 0 },
      ], { duration: opening ? 280 : 210, easing: 'cubic-bezier(.2,.72,.28,1)', fill: 'both' });
      animation.onfinish = settle;
    });
  }

}
