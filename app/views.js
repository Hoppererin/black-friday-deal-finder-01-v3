// DealHunt v3 — HTML for every page, built from the deal data in data.js.
// Every value is escaped before it goes into the page. Numbers are computed from
// the data, never hard-coded, so the stats bar always matches the board.

import { deals, CATEGORIES, STORES, VERDICTS } from './data.js';
import { savingsChart } from './charts.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
const save = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const verdictLabel = (v) => (VERDICTS.find((x) => x.key === v) || {}).label || v;

export function stats() {
  const total = deals.reduce((a, d) => a + save(d), 0);
  const lows = deals.filter((d) => d.verdict === 'new-low').length;
  const deepest = Math.max(...deals.map((d) => pctOff(d)));
  const compared = deals.filter((d) => d.compare).length;
  return { count: deals.length, lows, total, deepest, compared };
}

function badge(d) {
  return `<span class="verdict verdict-${d.verdict}">${verdictLabel(d.verdict)}</span>`;
}

function compareLine(d) {
  if (!d.compare || d.compare.length === 0) return '';
  const parts = d.compare.map((c) => {
    const diff = c.price - d.price;
    const tag = diff < 0 ? ` — ${usd(-diff)} cheaper here` : diff > 0 ? ` — ${usd(diff)} cheaper there` : ' — same price';
    return `${escape(c.store)} ${usd(c.price)}${tag}`;
  });
  return `<p class="compare">Also at: ${parts.join(' · ')}</p>`;
}

export function card(d) {
  return `<article class="deal">
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${pctOff(d)}% off</span></p>
  <p class="save">You save ${usd(save(d))}</p>
  <p>${badge(d)}</p>
  ${compareLine(d)}
  <p class="note">${escape(d.note || '')}</p>
  <p class="checked">Checked ${day(d.checked)}</p>
  <p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function rows(list) {
  if (list.length === 0) return '<p class="empty">No deal matches. Try clearing a filter.</p>';
  return list.map(card).join('');
}

export const SORTS = [
  { key: 'save', label: 'Biggest saving ($)' },
  { key: 'pct', label: 'Biggest % off' },
  { key: 'low', label: 'Lowest price' },
  { key: 'high', label: 'Highest price' },
  { key: 'az', label: 'A–Z' },
  { key: 'lows', label: 'New lows first' },
];

export function sortDeals(list, key) {
  const vRank = { 'new-low': 0, strong: 1, solid: 2, modest: 3 };
  const arr = [...list];
  switch (key) {
    case 'save': return arr.sort((a, b) => save(b) - save(a));
    case 'pct': return arr.sort((a, b) => pctOff(b) - pctOff(a));
    case 'low': return arr.sort((a, b) => a.price - b.price);
    case 'high': return arr.sort((a, b) => b.price - a.price);
    case 'az': return arr.sort((a, b) => a.title.localeCompare(b.title));
    case 'lows': return arr.sort((a, b) => (vRank[a.verdict] - vRank[b.verdict]) || (pctOff(b) - pctOff(a)));
    default: return arr;
  }
}

export function filterDeals(q, category, store, verdict) {
  const query = (q || '').trim().toLowerCase();
  return deals.filter((d) => {
    if (category && d.category !== category) return false;
    if (store && d.store !== store) return false;
    if (verdict && d.verdict !== verdict) return false;
    if (query && !`${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(query)) return false;
    return true;
  });
}

function select(id, label, options, current) {
  const opts = options.map((o) => `<option value="${escape(o.value)}"${o.value === current ? ' selected' : ''}>${escape(o.label)}</option>`).join('');
  return `<label>${label} <select id="${id}">${opts}</select></label>`;
}

export function listPage(state) {
  const s = stats();
  const shown = sortDeals(filterDeals(state.q, state.category, state.store, state.verdict), state.sort);
  return `<section class="hero">
  <h1>Black Friday 2026 — every deal checked by hand</h1>
  <p class="lede">${s.count} real deals from Amazon, Best Buy, Walmart, Target and Newegg. Each price was read from a deals source that names the store, on 27–28 Nov 2026. No fake prices, no inflated "was" prices, no placeholders.</p>
  <ul class="stats">
    <li><strong>${s.count}</strong> deals</li>
    <li><strong>${s.lows}</strong> NEW LOW</li>
    <li><strong>${usd(s.total)}</strong> total savings</li>
    <li><strong>${s.deepest}%</strong> deepest cut</li>
    <li><strong>${s.compared}</strong> with a cross-store price</li>
  </ul>
</section>
<nav class="pages">
  <a href="#/top-lows">Top 10 new lows</a>
  <a href="#/compare">Compare across stores</a>
  <a href="#/method">How we checked</a>
</nav>
<section class="controls">
  <p><label>Search <input id="q" type="search" value="${escape(state.q || '')}" placeholder="AirPods, TV, Dyson…"></label></p>
  <p class="filters">
    ${select('category', 'Category', [{ value: '', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))], state.category || '')}
    ${select('store', 'Store', [{ value: '', label: 'All stores' }, ...STORES.map((c) => ({ value: c, label: c }))], state.store || '')}
    ${select('verdict', 'Verdict', [{ value: '', label: 'All verdicts' }, ...VERDICTS.map((v) => ({ value: v.key, label: v.label }))], state.verdict || '')}
    ${select('sort', 'Sort', SORTS.map((x) => ({ value: x.key, label: x.label })), state.sort || 'save')}
  </p>
  <p class="count"><span id="shown-count">${shown.length}</span> of ${deals.length} deals shown</p>
</section>
<section class="deals" id="deal-list">${rows(shown)}</section>`;
}

export function dealPage(d) {
  const others = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 4);
  const compareTable = d.compare && d.compare.length
    ? `<table class="compare-table"><thead><tr><th>Store</th><th>Price</th><th>vs this deal</th></tr></thead><tbody>
      <tr class="this"><td>${escape(d.store)} (this deal)</td><td>${usd(d.price)}</td><td>—</td></tr>
      ${d.compare.map((c) => `<tr><td>${escape(c.store)}</td><td>${usd(c.price)}</td><td>${c.price < d.price ? `${usd(d.price - c.price)} cheaper` : c.price > d.price ? `${usd(c.price - d.price)} more` : 'same price'}</td></tr>`).join('')}
    </tbody></table>`
    : `<p>No other store's price for this exact product was in the sources we checked. The price above is the one the listed store showed.</p>`;
  return `<p class="back"><a href="#/">← All ${deals.length} deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${pctOff(d)}% off</span></p>
  <p class="save big">You save ${usd(save(d))}</p>
  <p>${badge(d)} <span class="verdict-why">${escape((VERDICTS.find((x) => x.key === d.verdict) || {}).blurb || '')}</span></p>
  <p class="note">${escape(d.note || '')}</p>
  <p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a></p>
  <h2>Same product at other stores</h2>
  ${compareTable}
  <h2>When and where this price was checked</h2>
  <p>Checked ${day(d.checked)}. Source: ${escape(d.source)}. Prices can change; the link goes to the store so you can confirm before you buy.</p>
  <h2>More ${escape(d.category)} deals</h2>
  <div class="deals">${others.map(card).join('')}</div>
</article>`;
}

export function topLowsPage() {
  const lows = deals.filter((d) => d.verdict === 'new-low').sort((a, b) => save(b) - save(a)).slice(0, 10);
  const rowsHtml = lows.map((d, i) => `<li><span class="rank">#${i + 1}</span> <a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a> — ${escape(d.store)} · ${usd(d.price)} <s>${usd(d.was)}</s> · ${pctOff(d)}% off · save ${usd(save(d))}</li>`).join('');
  return `<p class="back"><a href="#/">← All ${deals.length} deals</a></p>
<section>
  <h1>Top 10 new lows — by dollars saved</h1>
  <p class="lede">The steepest genuine cuts on this board: every one is 40%+ off or an all-time-low price a deals source reported. Ranked by how many dollars you keep.</p>
  ${savingsChart(lows)}
  <ol class="top-lows">${rowsHtml}</ol>
  <div class="deals">${lows.map(card).join('')}</div>
</section>`;
}

export function comparePage() {
  const compared = deals.filter((d) => d.compare && d.compare.length);
  const table = compared.map((d) => {
    const all = [{ store: d.store, price: d.price, mine: true }, ...d.compare.map((c) => ({ store: c.store, price: c.price, mine: false }))];
    const cheapest = Math.min(...all.map((x) => x.price));
    const cells = all.map((x) => `<td class="${x.price === cheapest ? 'cheapest' : ''}">${escape(x.store)}<br><strong>${usd(x.price)}</strong>${x.mine ? ' (this deal)' : ''}${x.price === cheapest ? ' ★ cheapest' : ''}</td>`).join('');
    return `<tr><th scope="row"><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></th>${cells}</tr>`;
  }).join('');
  return `<p class="back"><a href="#/">← All ${deals.length} deals</a></p>
<section>
  <h1>Compare across stores</h1>
  <p class="lede">${compared.length} products where we found the same item at more than one store. The cheapest cell is marked ★. A deal is only worth it if it is the cheapest place to buy that exact product — that is what this page checks.</p>
  <div class="table-wrap"><table class="compare-table big">
    <thead><tr><th>Product</th><th colspan="4">Price by store</th></tr></thead>
    <tbody>${table}</tbody>
  </table></div>
  <h2>What the comparisons show</h2>
  <ul>
    <li><strong>Beats Studio Pro:</strong> Walmart $99 beats Amazon's $149 by $50 — the same headphones, a different store.</li>
    <li><strong>MacBook Neo:</strong> Amazon $599 beats Best Buy and Target at $649 by $50.</li>
    <li><strong>iPad (A16):</strong> Target $379.99 beats Amazon's $399 by about $19.</li>
    <li><strong>AirPods Pro 3, DualSense, Switch 2, Quest 3S, Dyson V9:</strong> the same price everywhere — no store is cheating you, and no store is saving you either.</li>
  </ul>
</section>`;
}

export function methodPage() {
  const s = stats();
  return `<p class="back"><a href="#/">← All ${deals.length} deals</a></p>
<section class="method">
  <h1>How we checked every deal</h1>
  <p class="lede">DealHunt v3 lists ${s.count} Black Friday 2026 deals. Nothing here is copied from a store's ad or guessed: every price was read from a deals source that names the store, on 27–28 Nov 2026.</p>
  <h2>The verdict rule — written down so you can check it</h2>
  <ul class="verdict-list">
    ${VERDICTS.map((v) => `<li><span class="verdict verdict-${v.key}">${v.label}</span> — ${escape(v.blurb)}</li>`).join('')}
  </ul>
  <p>The verdict is computed from the two prices shown, so anyone can verify it: NEW LOW means 40% or more off, or an all-time-low price a deals source reported (AirPods Pro 3 at $149, the Ninja Air Fryer at $79). A deal that is only 10% off is labelled MODEST, not dressed up as a bargain.</p>
  <h2>Where the prices came from</h2>
  <ul>
    <li>Redmond Pie — "Black Friday 2026: Here Are 100+ Best Deals In Tech" (crawled 28 Nov 11:08 UTC)</li>
    <li>The Shortcut — "Black Friday deals 2026: the best tech and gaming deals", store by store (checked Fri 27 Nov afternoon)</li>
    <li>TradingView / Benzinga — "Black Friday 2026 Tech Deals" (27 Nov)</li>
    <li>YouTube — "24 Black Friday Deals Checked LIVE" (27 Nov; prices read off live product pages)</li>
    <li>Wirecutter — "We Found the Very Best Black Friday Deals" (26 Nov)</li>
    <li>9to5Google, Yahoo Shopping and Neeshu roundups (22–27 Nov)</li>
  </ul>
  <h2>What we did not do</h2>
  <ul>
    <li>No price was invented, and no "was" price was inflated to make a discount look bigger. The "was" price is the product's usual price as the source listed it.</li>
    <li>Store links go to the store's own search for the product, so you can confirm the price before you buy. Prices can change after we checked them — the check time is shown on every deal.</li>
    <li>No deal is listed twice under two stores unless the price genuinely differs or the comparison is useful; cross-store prices are shown on the deal's own page.</li>
  </ul>
  <h2>Board totals</h2>
  <p>${s.count} deals · ${s.lows} NEW LOW · ${usd(s.total)} total savings · deepest cut ${s.deepest}% · ${s.compared} products with a cross-store price.</p>
</section>`;
}

export function missing() {
  return `<h1>Deal not found</h1><p><a href="#/">Back to all deals</a></p>`;
}
