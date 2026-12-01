
// Progressive enhancement only: every page and disclosure works without scripts.
const rules = [...document.querySelectorAll('details.rule')];
document.querySelector('.controls').hidden = false;
document.querySelector('#expand').addEventListener('click', () => rules.forEach(x => x.open = true));
document.querySelector('#collapse').addEventListener('click', () => rules.forEach(x => x.open = false));
const menu = document.querySelector('.page-menu');
const wide = matchMedia('(min-width: 900px)');
menu.open = wide.matches;
wide.addEventListener('change', event => menu.open = event.matches);
function revealHash() {
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  const target = document.getElementById(id);
  if (!target) return;
  if (target.matches('details')) target.open = true;
  target.closest('details')?.setAttribute('open', '');
  requestAnimationFrame(() => target.scrollIntoView());
}
window.addEventListener('hashchange', revealHash);
revealHash();
let printState;
window.addEventListener('beforeprint', () => {
  printState = rules.map(x => x.open);
  rules.forEach(x => x.open = true);
});
window.addEventListener('afterprint', () => {
  if (printState) rules.forEach((x, i) => x.open = printState[i]);
});
document.querySelector('#print').addEventListener('click', () => window.print());
