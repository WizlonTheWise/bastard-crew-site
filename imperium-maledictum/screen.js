// Local, optional table finder. Never discard rows needed to interpret a result.
(() => {
  const panel = document.querySelector('.screen-tools');
  if (!panel) return;
  const sections = [...document.querySelectorAll('details.rule')];
  const query = document.querySelector('#table-query');
  const status = document.querySelector('#table-count');
  const empty = document.querySelector('#no-tables');
  const normalise = text => text.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  const text = sections.map(section => normalise(section.textContent));
  let previousOpen = null;
  function filter() {
    const terms = normalise(query.value).trim().split(/\s+/).filter(Boolean);
    if (terms.length && previousOpen === null) previousOpen = sections.map(section => section.open);
    let count = 0;
    sections.forEach((section, index) => {
      const match = terms.every(term => text[index].includes(term));
      section.hidden = !match;
      if (match) count++;
      if (terms.length && match) section.open = true;
      if (!terms.length && previousOpen) section.open = previousOpen[index];
    });
    if (!terms.length) previousOpen = null;
    empty.hidden = count !== 0;
    status.textContent = `${count} of ${sections.length} table sections${terms.length ? ' match. Matching sections are expanded.' : '. Search or open a section below.'}`;
  }
  function clear() { query.value = ''; filter(); }
  panel.hidden = false;
  query.addEventListener('input', filter);
  query.addEventListener('keydown', event => { if (event.key === 'Escape') clear(); });
  document.querySelector('#clear-query').addEventListener('click', () => { clear(); query.focus(); });
  // Clear even when a link repeats the current fragment and no hashchange fires.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    clear();
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (target?.matches('details.rule')) {
      target.open = true;
      requestAnimationFrame(() => target.scrollIntoView());
    }
  });
  window.addEventListener('hashchange', () => {
    clear();
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target?.matches('details.rule')) target.open = true;
  });
  let printHidden;
  window.addEventListener('beforeprint', () => {
    printHidden = sections.map(section => section.hidden);
    sections.forEach(section => { section.hidden = false; });
    empty.hidden = true;
  });
  window.addEventListener('afterprint', () => {
    if (printHidden) sections.forEach((section,index) => { section.hidden = printHidden[index]; });
    empty.hidden = !sections.every(section => section.hidden);
  });
  filter();
})();
