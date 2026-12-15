import { escapeHtml, formatPrice, getPlatformLabel } from '../api.js';

let subFilter = 'all';
let dealOnly = false;

export function renderPricingView(state) {
  const { games, platforms } = state.data;

  const filtered = games.filter((g) => {
    if (dealOnly && !(g.pricing?.discountPercent > 0)) return false;
    if (subFilter === 'gamePass') return g.subscriptions?.gamePass?.available;
    if (subFilter === 'psPlus') return g.subscriptions?.psPlus?.available;
    if (subFilter === 'nso') return g.subscriptions?.nso?.available;
    return true;
  });

  return `
    <div class="page-hero">
      <h1>Game Pricing &amp; Subscription Tracker</h1>
      <p>
        Compare sample retail prices, discounts, digital/physical availability, and exact tier requirements across
        <strong>Xbox Game Pass</strong>, <strong>PlayStation Plus</strong>, and <strong>Nintendo Switch Online</strong>.
      </p>
    </div>

    <div class="cards-3col section-block">
      ${platforms
        .map(
          (p) => `
        <div class="surface-card">
          <span class="badge badge-${escapeHtml(p.id)}" style="margin-bottom:8px;">${escapeHtml(p.subscriptionService.name)}</span>
          <h3 style="margin:0 0 8px;font-family:var(--font-display);font-size:1.1rem;">${escapeHtml(p.name)}</h3>
          <div style="display:grid;gap:6px;font-size:0.82rem;color:var(--text-secondary);">
            ${p.subscriptionService.tiers
              .map(
                (t) => `
              <div style="display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid var(--border-subtle);padding-bottom:4px;">
                <span>${escapeHtml(t.name)}</span>
                <strong style="font-family:var(--font-mono);color:var(--text-primary);">${t.monthlyUsd ? `$${t.monthlyUsd}/mo` : `$${t.annualUsd}/yr`}</strong>
              </div>`
              )
              .join('')}
          </div>
        </div>`
        )
        .join('')}
    </div>

    <div class="chip-row" style="align-items:center;">
      <button class="chip ${subFilter === 'all' ? 'active' : ''}" type="button" data-sub-filter="all">All Titles</button>
      <button class="chip ${subFilter === 'gamePass' ? 'active' : ''}" type="button" data-sub-filter="gamePass">Xbox Game Pass</button>
      <button class="chip ${subFilter === 'psPlus' ? 'active' : ''}" type="button" data-sub-filter="psPlus">PlayStation Plus</button>
      <button class="chip ${subFilter === 'nso' ? 'active' : ''}" type="button" data-sub-filter="nso">Nintendo Switch Online</button>
      <button class="chip ${dealOnly ? 'active' : ''}" type="button" id="toggle-deal-only">Discounted Only</button>
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Game</th>
            <th>Current / Original</th>
            <th>Formats</th>
            <th>Xbox Game Pass</th>
            <th>PlayStation Plus</th>
            <th>Nintendo Switch Online</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map((g) => {
              const disc = g.pricing?.discountPercent || 0;
              const gp = g.subscriptions?.gamePass;
              const psp = g.subscriptions?.psPlus;
              const nso = g.subscriptions?.nso;
              return `
                <tr>
                  <td>
                    <strong style="cursor:pointer;color:var(--accent-primary);" data-open-game="${escapeHtml(g.id)}">${escapeHtml(g.title)}</strong>
                    <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(getPlatformLabel(g.primaryPlatform))}</div>
                  </td>
                  <td>
                    <span style="font-family:var(--font-mono);font-weight:800;">${escapeHtml(formatPrice(g.pricing?.currentPrice))}</span>
                    ${
                      disc > 0
                        ? `<span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-muted);text-decoration:line-through;margin-left:5px;">${escapeHtml(formatPrice(g.pricing?.originalPrice))}</span>
                           <span class="badge badge-discount" style="margin-left:5px;">-${disc}%</span>`
                        : ''
                    }
                  </td>
                  <td style="font-size:0.8rem;">
                    ${g.pricing?.digitalAvailable ? 'Digital' : ''}${g.pricing?.digitalAvailable && g.pricing?.physicalAvailable ? ' / ' : ''}${g.pricing?.physicalAvailable ? 'Physical' : ''}
                  </td>
                  <td>
                    ${
                      gp?.available
                        ? `<span class="badge badge-xbox">${escapeHtml(gp.tiers.join(', '))}</span>`
                        : `<span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(gp?.note || 'Not Included')}</span>`
                    }
                  </td>
                  <td>
                    ${
                      psp?.available
                        ? `<span class="badge badge-playstation">${escapeHtml(psp.tiers.join(', '))}</span>`
                        : `<span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(psp?.note || 'Not Included')}</span>`
                    }
                  </td>
                  <td>
                    ${
                      nso?.available
                        ? `<span class="badge badge-nintendo">${escapeHtml(nso.tiers.join(', '))}</span>`
                        : `<span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(nso?.note || 'Not Included')}</span>`
                    }
                  </td>
                  <td>
                    <button class="btn btn-sm" type="button" data-open-game="${escapeHtml(g.id)}">Price &amp; Alert</button>
                  </td>
                </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function bindPricingEvents(root, rerender) {
  root.querySelectorAll('[data-sub-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      subFilter = btn.dataset.subFilter;
      rerender();
    });
  });

  const dealBtn = root.querySelector('#toggle-deal-only');
  if (dealBtn) {
    dealBtn.addEventListener('click', () => {
      dealOnly = !dealOnly;
      rerender();
    });
  }
}
