// DealHunt v3 — the router. Hash routes, no network: the deals live in data.js.
//   #/              the deal list, with search + filters + 6 sorts
//   #/deal/<id>     one deal, with its cross-store prices
//   #/top-lows      the top 10 new lows by dollars saved
//   #/compare       the same product at more than one store
//   #/method        how every price was checked
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture. window.__applyShot(name) jumps to
// a named view for screenshots; window.advanceTime is not needed here because the
// board is a static snapshot of prices checked 27–28 Nov 2026.

import { deals } from './data.js';
import { listPage, dealPage, topLowsPage, comparePage, methodPage, missing, rows, filterDeals, sortDeals } from './views.js';

const app = document.getElementById('app');

function stateFromInputs() {
  const q = document.getElementById('q');
  const category = document.getElementById('category');
  const store = document.getElementById('store');
  const verdict = document.getElementById('verdict');
  const sort = document.getElementById('sort');
  return {
    q: q ? q.value : '',
    category: category ? category.value : '',
    store: store ? store.value : '',
    verdict: verdict ? verdict.value : '',
    sort: sort ? sort.value : 'save',
  };
}

function refreshList() {
  const list = document.getElementById('deal-list');
  const count = document.getElementById('shown-count');
  if (!list) return;
  const st = stateFromInputs();
  const shown = sortDeals(filterDeals(st.q, st.category, st.store, st.verdict), st.sort);
  list.innerHTML = rows(shown);
  if (count) count.textContent = String(shown.length);
}

function wireList() {
  const q = document.getElementById('q');
  if (q) q.addEventListener('input', refreshList);
  for (const id of ['category', 'store', 'verdict', 'sort']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', refreshList);
  }
}

export function applyShot(name) {
  const shots = {
    overview: '#/',
    deal: '#/deal/airpods-pro-3',
    'top-lows': '#/top-lows',
    phone: '#/',
  };
  if (shots[name]) location.hash = shots[name];
  return true;
}
window.applyShot = applyShot;

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealHunt`;
    app.innerHTML = found ? dealPage(found) : missing();
  } else if (hash.startsWith('#/top-lows')) {
    document.title = 'Top 10 new lows | DealHunt';
    app.innerHTML = topLowsPage();
  } else if (hash.startsWith('#/compare')) {
    document.title = 'Compare across stores | DealHunt';
    app.innerHTML = comparePage();
  } else if (hash.startsWith('#/method')) {
    document.title = 'How we checked | DealHunt';
    app.innerHTML = methodPage();
  } else {
    document.title = 'DealHunt — Black Friday 2026 deals, checked';
    app.innerHTML = listPage({ q: '', category: '', store: '', verdict: '', sort: 'save' });
    wireList();
  }
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
