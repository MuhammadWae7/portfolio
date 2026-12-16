/* SUTRA — app entry: boot store, wire interactions, start router. */

import { init, parseRoute } from './store.js';
import { render, onAction, onInput, onChange, wireLive } from './ui.js';

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  const main = document.getElementById('main');
  main.focus({ preventScroll: true });
  main.scrollIntoView();
});
document.addEventListener('click', onAction);
document.addEventListener('input', onInput);
document.addEventListener('change', onChange);
window.addEventListener('hashchange', () => { parseRoute(); render(); });

(async () => {
  await init();
  wireLive();
  if (!location.hash) history.replaceState(null, '', '#/');
  parseRoute();
  render();
})();
