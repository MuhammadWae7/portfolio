import { mountControls } from './controls';
import type { Assembly } from './scene';

const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
function smooth(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}
const select = <T extends Element>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector);
const all = <T extends Element>(selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(selector));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touchDevice = matchMedia('(pointer: coarse)');
const galleryMode = matchMedia('(min-width: 980px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)');
const stackedMode = matchMedia('(max-width: 760px) and (min-height: 531px), (max-width: 539px)');
const rtl = document.documentElement.dir === 'rtl';


const figure = select<HTMLElement>('[data-hero-figure]')!;
const parts = select<HTMLElement>('[data-parts]')!;
const hero = select<HTMLElement>('[data-hero]')!;
const space = select<HTMLElement>('.machine-space')!;
const copy = select<HTMLElement>('.hero-copy')!;
const scrollLink = select<HTMLElement>('.scroll-link')!;
const sceneControls = select<HTMLElement>('.scene-controls')!;
const topbar = select<HTMLElement>('.topbar')!;
mountControls();
const sceneInput = select<HTMLButtonElement>('[data-input]')!;
const stageView = select<HTMLElement>('.stage-view')!;
let activeTab = 0;
const canvas = select<HTMLElement>('[data-canvas]')!;
const startScene = select<HTMLButtonElement>('[data-start-scene]')!;
const progress = select<HTMLElement>('[data-progress]')!;
const explorer = select<HTMLElement>('[data-explorer]')!;

const stage = select<HTMLElement>('[data-stage]')!;
const stageCount = select<HTMLElement>('[data-stage-count]', stage)!;
const stageName = select<HTMLElement>('[data-stage-name]', stage)!;
const stagePreview = select<HTMLAnchorElement>('[data-stage-preview]', stage)!;
const stageShots = select<HTMLElement>('[data-stage-shots]', stage)!;
const stageShotCount = select<HTMLElement>('[data-shot-count]', stage)!;
const caseEntries = all<HTMLElement>('[data-case]', explorer);
type Shot = { file: string; src: string; srcset: string; alt: string; title: string };
const caseShots = caseEntries.map(entry => JSON.parse(entry.dataset.shots || '[]') as Shot[]);
const activeShots = caseEntries.map(() => 0);
const plates = new Map<number, HTMLElement>();
const indexLinks = all<HTMLAnchorElement>('[data-select]', stage);
const sectionLinks = all<HTMLAnchorElement>('[data-section-link]');
const sections = sectionLinks.map(link => document.getElementById(link.dataset.sectionLink!)!);
const scrollRoot = document.scrollingElement ?? document.documentElement;

let assembly: Assembly | null = null;
let assemblyRequested = false;
let assemblyFailed = false;
let sceneEnabled = false;
let focusSceneOnReady = false;

let visibleProject = -1;
let visibleSection = -2;
let frame = 0;
let previousLayout = '';
let readingPosition: { element: HTMLElement; offset: number; atBottom: boolean } | null = null;

function syncStageShot(index: number) {
  const shots = caseShots[index];
  if (!shots.length) return;
  const shotIndex = ((activeShots[index] % shots.length) + shots.length) % shots.length;
  activeShots[index] = shotIndex;
  const shot = shots[shotIndex];
  const { name, case: key } = caseEntries[index].dataset;
  stagePreview.href = shot.file;
  stagePreview.dataset.project = key;
  stagePreview.dataset.shot = String(shotIndex);
  stagePreview.dataset.title = shots.length > 1 ? shot.title : name;
  stagePreview.dataset.alt = shot.alt;
  const multi = shots.length > 1;
  stageShots.hidden = !multi;
  const counter = `${String(shotIndex + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}`;
  stageShotCount.textContent = counter;

  const plate = plates.get(index);
  if (plate && multi) {
    const main = select<HTMLImageElement>('.screen-main img', plate);
    const back = select<HTMLImageElement>('.screen-back img', plate);
    const secondary = shots[(shotIndex + 1) % shots.length];
    if (main) { main.src = shot.src; main.srcset = shot.srcset; main.alt = shot.alt; }
    if (back) { back.src = secondary.src; back.srcset = secondary.srcset; back.alt = secondary.alt; }
  }
}

function stepProjectShot(delta: number) {
  if (visibleProject < 0) return;
  const shots = caseShots[visibleProject];
  if (shots.length < 2) return;
  activeShots[visibleProject] = (activeShots[visibleProject] + delta + shots.length) % shots.length;
  syncStageShot(visibleProject);
  requestUpdate();
}

function activateProject(index: number) {
  if (index === visibleProject) return;
  const animate = visibleProject >= 0 && galleryMode.matches;
  visibleProject = index;
  const { name, index: label } = caseEntries[index].dataset;
  // The inline artwork is also the no-script fallback. Only mount a copy
  // in the sticky gallery once the visitor reaches that project.
  if (!plates.has(index)) {
    const source = select<HTMLElement>('[data-case-art]', caseEntries[index])!;
    const plate = source.cloneNode(true) as HTMLElement;
    plate.setAttribute('aria-hidden', 'true');
    stageView.insertBefore(plate, stagePreview);
    plates.set(index, plate);
  }
  plates.forEach((plate, i) => plate.classList.toggle('is-current', index === i));
  indexLinks.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  stageCount.textContent = label!;
  stageName.textContent = name!;
  syncStageShot(index);
  if (animate) {
    for (const target of [stageCount, stageName]) {
      target.getAnimations().forEach(animation => animation.cancel());
      target.animate([
        { opacity: .35, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 240, easing: 'cubic-bezier(.2,.72,.28,1)' });
    }
  }
}

function activateSection(index: number) {
  if (index === visibleSection) return;
  visibleSection = index;
  sectionLinks.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function updateScroll() {
  frame = 0;
  const h = innerHeight;
  const pinned = galleryMode.matches;
  const live = assembly && figure.classList.contains('has-3d');
  const header = topbar.offsetHeight;
  const dock = live && !pinned ? Math.min(innerWidth*.78, (h-header)*.345) : 0;
  const layout = live ? (pinned ? 'split' : 'docked') : (pinned ? 'gallery' : 'inline');
  const maxY = scrollRoot.scrollHeight - h;
  // Media queries can reflow the gallery before the change event. Use the last
  // painted position, including the space that a docked screen takes up.
  if (previousLayout !== layout && readingPosition) {
    const { element, offset, atBottom } = readingPosition;
    const inset = header + (element.hasAttribute('data-case') ? dock : 0);
    const top = scrollRoot.scrollTop + element.getBoundingClientRect().top - inset - offset;
    window.scrollTo({ top: atBottom ? maxY : top, behavior: 'instant' });
  }
  previousLayout = layout;
  const y = scrollRoot.scrollTop;
  const reading = maxY > 0 ? clamp(y / maxY) : 0;
  const sectionPositions = sections.map(section => section.getBoundingClientRect().top);
  const marker = pinned ? h*.45 : header+dock+(h-header-dock)*.32;
  const currentSection = sectionPositions.reduce((active,p,i) => p <= marker ? i : active, -1);
  const cases = caseEntries.map(entry => entry.getBoundingClientRect());
  const bounds = live ? space.getBoundingClientRect() : null;
  const to = live && pinned ? stageView.getBoundingClientRect() : null;
  const stageTop = to ? stage.getBoundingClientRect().top : 0;

  const project = cases.reduce((active,b,i)=> b.top<=marker ? i : active,0);
  if (currentSection < 0) {
    readingPosition = null;
  } else {
    const inProject = currentSection === 0 && cases[project].top <= marker && sectionPositions[0] < header;
    const offset = inProject ? cases[project].top - header - dock : sectionPositions[currentSection] - header;
    readingPosition = {
      element: inProject ? caseEntries[project] : sections[currentSection],
      offset: Math.max(offset, -.32 * (h - header - dock)),
      atBottom: maxY - y < 2,
    };
  }
  activateSection(reading>.984 ? 2 : currentSection);
  progress.style.setProperty('--read',reading.toFixed(4));
  if (!live && !pinned) return;

  const within = clamp((marker-cases[project].top)/cases[project].height);
  activateProject(project);
  if (!assembly || !bounds) {
    stage.style.setProperty('--case-y', `${-10+within*17}deg`);
    stage.style.setProperty('--case-x', `${8-within*11}deg`);
    stage.style.setProperty('--back-y', `${11-within*14}deg`);
    return;
  }
  const [workTop, resumeTop, contactTop] = sectionPositions;
  const blend = smooth((h-workTop)/Math.min(.83*h,h-header-16));
  const intro = 1-smooth(y/(h*.39));
  const stacked = stackedMode.matches;
  const inspect = smooth((y/h-.3)/.2)*(1-smooth(blend/.24));
  parts.hidden = inspect===0;
  parts.inert = inspect<.15;
  parts.style.opacity = String(inspect);
  const split = Math.min(clamp(y/(h*.54)),1-blend);
  const resume = smooth((marker+.27*h-resumeTop)/(.54*h));
  const contact = smooth((marker+.25*h-contactTop)/(.5*h));
  const view = contact>=.5 ? 'contact' : resume>=.5 ? 'resume' : blend>.52 ? 'work' : 'home';
  const endWidth = to ? Math.min(to.width,to.height*1.07) : dock*1.09;
  const cx = to ? to.left+to.width/2 : innerWidth/2;
  const cy = to ? header+.03*h+38+to.height/2 : header+dock/2;
  const available = stacked ? h-bounds.top-46 : h-header-54;
  const homeWidth = Math.min(bounds.width,Math.max(175,available*1.09));
  const fit = homeWidth + (Math.min(bounds.width,h*.61)-homeWidth)*smooth((y/h-.21)/.34);
  const width = fit*(1-blend)+endWidth*blend;
  const x = (bounds.left+bounds.width/2)*(1-blend)+cx*blend-width/2;
  const y0 = stacked ? bounds.top+homeWidth/2.18 : Math.min(bounds.top+bounds.height/2,h-homeWidth/2.18-48);
  const homeY = y0 + (Math.max(h*.53,header+fit/2.18)-y0)*smooth((y/h-.2)/.38);
  const top = homeY*(1-blend)+cy*blend-width/2.18;

  hero.style.setProperty('--intro', String(intro));
  hero.style.setProperty('--lift',(-100*(1-intro))+'px');
  copy.inert = scrollLink.inert = intro<.1;
  if (to) {
    const opacity = smooth((blend-.8)/.2)*(1-smooth(resume/.24));
    stage.style.opacity = String(opacity);
    stage.inert = opacity<.15;
    stage.style.setProperty('--align', (header+h*.03-stageTop)+'px');
  }
  const controls = 1-smooth(blend/.28);
  sceneControls.inert = controls<.15;
  sceneControls.style.opacity = String(controls);
  figure.classList.toggle('is-docked', !pinned && blend > .9);
  figure.style.setProperty('--docked',String(smooth((blend-.76)/.24)));
  figure.style.setProperty('--cue',String(clamp(1-y/(.27*h))));
  figure.style.width = bounds.width+'px';
  figure.style.setProperty('--counter-scale',String(bounds.width/width));
  figure.style.transform = `translate3d(${x}px,${top}px,0) scale(${width/bounds.width})`;
  if (figure.dataset.view!==view) {
    figure.dataset.view = view;
    sceneInput.setAttribute('aria-label',sceneInput.dataset[view]!);
    sceneInput.title = view==='home' ? '' : sceneInput.dataset[view]!;
  }
  assembly.setScroll({split, blend, project, shot: activeShots[project], within, resume, contact, tab:activeTab, view});
}
function requestUpdate() {
  if (!frame) frame = requestAnimationFrame(updateScroll);
}

window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', requestUpdate, { passive: true });
window.addEventListener('hashchange', requestUpdate);
window.addEventListener('load', () => requestAnimationFrame(() => document.documentElement.classList.add('nav-ready')));
galleryMode.addEventListener('change', requestUpdate);
if ('ResizeObserver' in window) new ResizeObserver(requestUpdate).observe(explorer);
activateProject(0);
explorer.classList.add('has-gallery', 'stage-ready');
requestUpdate();
// A font can swap in after `load` and move every case; re-measure once it settles.
document.fonts?.ready.then(requestUpdate, () => {});

const tablist = select<HTMLElement>('[data-tabs]');
if (tablist) {
  const tabs = all<HTMLButtonElement>('[data-tab]', tablist);
  const panes = all<HTMLElement>('[data-pane]', tablist.parentElement!);
  const activateTab = (idx: number, focus = false) => {
    activeTab = idx;
    requestUpdate();
    tabs.forEach((tab, i) => {
      const enabled = idx === i;
      tab.setAttribute('aria-selected', String(enabled));
      tab.tabIndex = enabled ? 0 : -1;
      panes[i].inert = !enabled;
      // The outgoing panel stays visually present for the crossfade.
      panes[i].setAttribute('aria-hidden', String(!enabled));
    });
    if (focus) tabs[idx].focus();
  };
  tablist.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    const pane = panes[i];
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', pane.id);
    pane.setAttribute('role', 'tabpanel');
    pane.setAttribute('aria-labelledby', tab.id);
    pane.tabIndex = 0;
    tab.addEventListener('click', () => activateTab(i));
    tab.addEventListener('keydown', (event) => {
      let next: number;
      switch (event.key) {
        case 'ArrowRight': next = i + (rtl ? -1 : 1); break;
        case 'ArrowLeft': next = i + (rtl ? 1 : -1); break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      activateTab((next + tabs.length) % tabs.length, true);
    });
  });
  activateTab(0);
  tablist.classList.add('is-ready');
}

for (const direction of [-1, 1] as const) {
  const selector = direction < 0 ? '[data-shot-prev]' : '[data-shot-next]';
  select(selector, stageShots)?.addEventListener('click', () => stepProjectShot(direction));
}
stageView.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
  if (caseShots[visibleProject]?.length < 2) return;
  event.preventDefault();
  stepProjectShot(event.key === 'ArrowLeft' ? -1 : 1);
});
let lastStageWheel = 0;
stageView.addEventListener('wheel', event => {
  if (caseShots[visibleProject]?.length < 2) return;
  const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
  const distance = event.shiftKey ? event.deltaY : event.deltaX;
  const now = performance.now();
  if (!horizontal || Math.abs(distance) < 12 || now - lastStageWheel < 360) return;
  event.preventDefault();
  lastStageWheel = now;
  stepProjectShot(distance > 0 ? 1 : -1);
}, {passive:false});
figure.addEventListener('scene:shot', event => {
  const direction = (event as CustomEvent<number>).detail;
  if (direction === -1 || direction === 1) stepProjectShot(direction);
});

const dialog = select<HTMLDialogElement>('[data-dialog]');
if (dialog && typeof dialog.showModal === 'function') {
  const close = select<HTMLButtonElement>('[data-close]', dialog)!;
  const label = select<HTMLElement>('[data-preview-title]', dialog)!;
  const image = select<HTMLImageElement>('[data-preview-image]', dialog)!;
  const full = select<HTMLAnchorElement>('[data-full-image]', dialog)!;
  const dialogShots = select<HTMLElement>('[data-dialog-shots]', dialog)!;
  const dialogShotCount = select<HTMLElement>('[data-dialog-shot-count]', dialog)!;
  let opener: HTMLElement | null = null;
  let dialogProject = -1;
  let dialogShot = 0;

  const showDialogShot = (projectIndex: number, shotIndex: number) => {
    const shots = caseShots[projectIndex];
    if (!shots?.length) return;
    dialogProject = projectIndex;
    dialogShot = ((shotIndex % shots.length) + shots.length) % shots.length;
    const shot = shots[dialogShot];
    const multi = shots.length > 1;
    label.textContent = multi ? shot.title : (caseEntries[projectIndex].dataset.name || shot.title);
    image.alt = shot.alt;
    image.src = shot.file;
    full.href = shot.file;
    dialogShots.hidden = !multi;
    if (multi) {
      dialogShotCount.textContent = `${String(dialogShot + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}`;
      activeShots[projectIndex] = dialogShot;
      if (projectIndex === visibleProject) {
        syncStageShot(projectIndex);
        requestUpdate();
      }
    }
  };

  select('[data-shot-prev]', dialogShots)?.addEventListener('click', () => showDialogShot(dialogProject, dialogShot - 1));
  select('[data-shot-next]', dialogShots)?.addEventListener('click', () => showDialogShot(dialogProject, dialogShot + 1));

  for (const link of all<HTMLAnchorElement>('[data-preview]')) {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = document.activeElement===sceneInput ? sceneInput : link;
      const projectIndex = caseEntries.findIndex(entry => entry.dataset.case === link.dataset.project);
      if (projectIndex >= 0) {
        const requested = link.dataset.shot != null ? Number(link.dataset.shot) : activeShots[projectIndex];
        showDialogShot(projectIndex, requested);
      } else {
        dialogProject = -1;
        dialogShots.hidden = true;
        label.textContent = link.dataset.title || link.textContent || '';
        image.alt = link.dataset.alt || '';
        image.src = link.href;
        full.href = link.href;
      }
      dialog.showModal();
    });
  }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  });
}

select<HTMLAnchorElement>('.locale-link')?.addEventListener('click', (event) => {
  const link = event.currentTarget as HTMLAnchorElement;
  const hash = location.hash;
  const other = new URL(link.href);
  other.hash = hash && /^#[a-z-]+$/.test(hash) && document.getElementById(hash.slice(1)) ? hash : '';
  link.href = other.href;
});

const connection = (navigator as Navigator & { connection?: { saveData?: boolean } & EventTarget }).connection;
const saveData = () => connection?.saveData === true;
function setSceneReady(ready: boolean) {
  const focusScene = ready && focusSceneOnReady;
  const target = document.getElementById(location.hash.slice(1));
  const atBottom = scrollRoot.scrollHeight - innerHeight - scrollRoot.scrollTop < 2;
  const anchored = target && ((target.id === 'contact' && atBottom) || Math.abs(
    target.getBoundingClientRect().top - topbar.offsetHeight - parseFloat(getComputedStyle(target).scrollMarginTop)
  ) < 3);

  figure.classList.toggle('has-3d',ready);
  stageView.tabIndex = ready ? -1 : 0;
  figure.querySelector('.hero-poster')!.setAttribute('aria-hidden', String(ready));
  document.documentElement.classList.toggle('live',ready);
  if (ready) startScene.hidden = true;
  if (ready) {
    document.querySelector('main')!.append(figure);
  } else {
    space.append(figure);
    figure.classList.remove('is-docked');
    figure.dataset.view = 'home';
    figure.removeAttribute('style');
    copy.inert = scrollLink.inert = stage.inert = false;
    stage.style.opacity = '';
    stage.style.removeProperty('--align');
    parts.hidden = true;
  }
  if (anchored) target.scrollIntoView({ behavior: 'instant' });
  if (focusScene) {
    focusSceneOnReady = false;
    sceneInput.focus({ preventScroll: true });
  }
  requestUpdate();
}

function reconcileAssembly() {
  const fallback = reduced.matches || saveData();
  startScene.hidden = fallback || !!assembly || !touchDevice.matches;
  startScene.disabled = assemblyRequested || assemblyFailed;
  startScene.textContent = startScene.dataset[assemblyFailed ? 'unavailable' : assemblyRequested ? 'loading' : 'start']!;
  if (fallback) {
    try {
      assembly?.dispose();
    } finally {
      // Even a partial teardown must leave the poster and document layout usable.
      assembly = null;
      canvas.replaceChildren();
      setSceneReady(false);
    }
    return;
  }
  // Touch devices keep the inexpensive poster until the visitor requests 3D.
  // Creating the WebGL context itself can block a mobile main thread.
  if (touchDevice.matches && !sceneEnabled) return;
  if (assembly || assemblyRequested || assemblyFailed) return;
  assemblyRequested = true;
  startScene.disabled = true;
  startScene.textContent = startScene.dataset.loading!;
  const start = async () => {
    try {
      if (reduced.matches || saveData()) return;
      // Reuse the probe so unsupported browsers never fetch Three.js.
      const surface = document.createElement('canvas');
      const context = surface.getContext('webgl2', { alpha: true, antialias: true });
      if (!context) {
        assemblyFailed = true;
        return;
      }
      const { mountAssembly } = await import('./scene');
      if (reduced.matches || saveData() || context.isContextLost()) return;
      assembly = mountAssembly(canvas, context, setSceneReady);
    } catch {
      assemblyFailed = true;
      // A failure can happen after setReady(true) has already moved the figure
      // into the fixed stage; reset the complete live state, not only the class.
      canvas.replaceChildren();
      setSceneReady(false);
    } finally {
      assemblyRequested = false;
      startScene.hidden = reduced.matches || saveData() || !!assembly || !touchDevice.matches;
      startScene.disabled = assemblyFailed;
      startScene.textContent = startScene.dataset[assemblyFailed ? 'unavailable' : 'start']!;
    }
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 650 });
  else setTimeout(start, 80);
}

startScene.addEventListener('click', () => {
  focusSceneOnReady = document.activeElement === startScene;
  sceneEnabled = true;
  reconcileAssembly();
});
touchDevice.addEventListener('change', reconcileAssembly);
reconcileAssembly();
reduced.addEventListener('change', () => {
  reconcileAssembly();
  requestUpdate();
});
connection?.addEventListener?.('change', reconcileAssembly);
