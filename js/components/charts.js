import { escapeHtml, formatPrice } from '../api.js';

export function renderPlatformBarStats(games) {
  const counts = {
    xbox: games.filter((g) => g.primaryPlatform === 'xbox').length,
    playstation: games.filter((g) => g.primaryPlatform === 'playstation').length,
    nintendo: games.filter((g) => g.primaryPlatform === 'nintendo').length
  };
  const max = Math.max(1, counts.xbox, counts.playstation, counts.nintendo);

  const rows = [
    { label: 'Xbox Series X/S', count: counts.xbox, color: 'var(--xbox-color)' },
    { label: 'PlayStation 5', count: counts.playstation, color: 'var(--ps-color)' },
    { label: 'Nintendo Switch', count: counts.nintendo, color: 'var(--nintendo-color)' }
  ];

  const exclBreakdown = [
    {
      label: 'Permanent Exclusives',
      count: games.filter((g) => g.exclusivity?.type === 'Permanent').length,
      color: 'var(--success)'
    },
    {
      label: 'Ecosystem (Console+PC)',
      count: games.filter((g) => g.exclusivity?.type === 'Ecosystem (Console + PC)').length,
      color: 'var(--info)'
    },
    {
      label: 'Timed Exclusives',
      count: games.filter((g) => g.exclusivity?.type === 'Timed').length,
      color: 'var(--warning)'
    },
    {
      label: 'Former Exclusives',
      count: games.filter((g) => g.exclusivity?.category === 'previously-exclusive').length,
      color: 'var(--purple)'
    }
  ];

  return `
    <div class="surface-card">
      <div class="section-header" style="margin-bottom:14px;">
        <div>
          <h3 style="margin:0;font-family:var(--font-display);font-size:1.1rem;">Platform &amp; Exclusivity Statistics</h3>
          <p class="section-subtitle">Breakdown across ${games.length} tracked titles</p>
        </div>
      </div>
      <div style="margin-bottom:18px;">
        ${rows
          .map(
            (r) => `
          <div class="bar-chart-row">
            <span style="font-size:0.84rem;font-weight:600;">${escapeHtml(r.label)}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width:${Math.round((r.count / max) * 100)}%;background:${r.color};"></div>
            </div>
            <strong style="text-align:right;font-family:var(--font-mono);font-size:0.85rem;">${r.count}</strong>
          </div>`
          )
          .join('')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">
        ${exclBreakdown
          .map(
            (b) => `
          <div style="padding:10px 12px;border-radius:10px;background:var(--bg-secondary);border:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:0.78rem;color:var(--text-secondary);">${escapeHtml(b.label)}</span>
            <strong style="font-family:var(--font-mono);color:${b.color};">${b.count}</strong>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

export function renderPriceHistorySparkline(history = []) {
  if (!history.length) return '';
  if (history.length === 1) {
    return `<div style="font-size:0.82rem;color:var(--text-secondary);">Price point: <strong>${escapeHtml(formatPrice(history[0].price))}</strong> (${escapeHtml(history[0].label)})</div>`;
  }

  const prices = history.map((h) => h.price);
  const max = Math.max(...prices, 1);
  const min = Math.min(...prices, 0);
  const span = Math.max(1, max - min);
  const width = 260;
  const height = 56;
  const pad = 8;

  const points = history
    .map((h, i) => {
      const x = pad + (i / (history.length - 1)) * (width - pad * 2);
      const y = height - pad - ((h.price - min) / span) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return `
    <div>
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="56" style="max-width:280px;overflow:visible;" aria-label="Sample price history chart">
        <polyline fill="none" stroke="var(--accent-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${points}" />
      </svg>
      <div style="display:flex;flex-wrap:wrap;gap:6px 12px;font-size:0.74rem;color:var(--text-muted);margin-top:4px;">
        ${history.map((h) => `<span>${escapeHtml(h.label)}: <strong>${escapeHtml(formatPrice(h.price))}</strong></span>`).join('')}
      </div>
    </div>
  `;
}
