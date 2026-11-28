// DealHunt v3 — a small SVG bar chart of the biggest dollar savings.
// Pure function of the deals; no network, no fonts, no images.

export function savingsChart(items) {
  const rows = [...items].sort((a, b) => (b.was - b.price) - (a.was - a.price)).slice(0, 10);
  const max = Math.max(...rows.map((d) => d.was - d.price));
  const W = 640, H = 26 * rows.length + 8, LABEL = 250, BAR_MAX = 280;
  const bars = rows.map((d, i) => {
    const y = 8 + i * 26;
    const w = Math.max(4, Math.round(((d.was - d.price) / max) * BAR_MAX));
    const short = d.title.length > 32 ? d.title.slice(0, 31) + '…' : d.title;
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    return `<text class="bar-label" x="0" y="${y + 13}">${esc(short)}</text>` +
      `<rect x="${LABEL}" y="${y}" width="${w}" height="16" rx="3" fill="#c81e1e"/>` +
      `<text class="bar-value" x="${LABEL + w + 6}" y="${y + 13}">$${Math.round(d.was - d.price).toLocaleString('en-US')}</text>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Top 10 deals by dollars saved">${bars}</svg>`;
}
