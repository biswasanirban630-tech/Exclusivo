import { escapeHtml, formatPrice, getSubscriptionSummary } from '../api.js';

let compareTab = 'games';

export function renderCompareView(state) {
  const { games, platforms } = state.data;
  const selectedGames = state.compareList
    .map((id) => games.find((g) => g.id === id))
    .filter(Boolean);

  const slots = [0, 1, 2].map((i) => selectedGames[i] || null);

  return `
    <div class="page-hero">
      <h1>Game &amp; Platform Comparison Hub</h1>
      <p>
        Compare up to <strong>3 games side-by-side</strong> or inspect a full platform-vs-platform breakdown across Xbox Series X/S, PlayStation 5, and Nintendo Switch.
      </p>
    </div>

    <div class="tabs">
      <button class="tab-btn ${compareTab === 'games' ? 'active' : ''}" type="button" data-cmp-tab="games">
        Game Comparison (${selectedGames.length}/3)
      </button>
      <button class="tab-btn ${compareTab === 'platforms' ? 'active' : ''}" type="button" data-cmp-tab="platforms">
        Platform Comparison (Xbox vs PS5 vs Switch)
      </button>
    </div>

    ${
      compareTab === 'games'
        ? renderGameComparison(slots, games)
        : renderPlatformComparison(platforms, games)
    }
  `;
}

function renderGameComparison(slots, allGames) {
  const rows = [
    {
      label: 'Cover & Title',
      render: (g) =>
        g
          ? `<div style="display:flex;gap:10px;align-items:center;">
               <img src="./${escapeHtml(g.coverImage)}" alt="${escapeHtml(g.title)}" style="width:46px;height:62px;border-radius:6px;object-fit:cover;" />
               <div>
                 <strong style="cursor:pointer;color:var(--accent-primary);" data-open-game="${escapeHtml(g.id)}">${escapeHtml(g.title)}</strong>
                 <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(g.developer)}</div>
               </div>
             </div>`
          : '<span style="color:var(--text-muted);">Empty Slot</span>'
    },
    {
      label: 'Exclusivity',
      render: (g) => (g ? `<strong>${escapeHtml(g.exclusivity?.label)}</strong>` : '—')
    },
    {
      label: 'Platforms',
      render: (g) => (g ? escapeHtml((g.supportedPlatforms || []).join(', ')) : '—')
    },
    {
      label: 'Current Price',
      render: (g) => (g ? `<strong style="font-family:var(--font-mono);">${escapeHtml(formatPrice(g.pricing?.currentPrice))}</strong>` : '—')
    },
    {
      label: 'Critic Score',
      render: (g) => (g ? (g.rating ? `<strong style="font-family:var(--font-mono);">${g.rating}/100</strong>` : 'Pending') : '—')
    },
    {
      label: 'Release Date',
      render: (g) => (g ? escapeHtml(g.releaseDate) : '—')
    },
    {
      label: 'Subscriptions',
      render: (g) => {
        if (!g) return '—';
        const subs = getSubscriptionSummary(g);
        return subs.length ? subs.map((s) => `${s.label} (${s.tiers.join(', ')})`).join(' · ') : 'Not Included';
      }
    },
    {
      label: 'Porting Status',
      render: (g) => (g ? escapeHtml(g.portingStatus?.status) : '—')
    }
  ];

  return `
    <div class="surface-card section-block">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;">
        ${slots
          .map(
            (g, idx) => `
          <div class="filter-field">
            <label for="cmp-slot-${idx}">Slot ${idx + 1}</label>
            <select id="cmp-slot-${idx}" data-cmp-slot="${idx}">
              <option value="">-- Select Game --</option>
              ${allGames
                .map(
                  (opt) => `<option value="${escapeHtml(opt.id)}" ${g && g.id === opt.id ? 'selected' : ''}>${escapeHtml(opt.title)}</option>`
                )
                .join('')}
            </select>
          </div>`
          )
          .join('')}
      </div>
    </div>

    <div class="compare-grid">
      ${rows
        .map(
          (row) => `
        <div class="compare-cell label">${escapeHtml(row.label)}</div>
        ${slots.map((g) => `<div class="compare-cell">${row.render(g)}</div>`).join('')}`
        )
        .join('')}
    </div>
  `;
}

function renderPlatformComparison(platforms, games) {
  const metricsFor = (id) => {
    const owned = games.filter((g) => g.primaryPlatform === id);
    const rated = owned.filter((g) => typeof g.rating === 'number');
    const avg = rated.length ? (rated.reduce((s, g) => s + g.rating, 0) / rated.length).toFixed(1) : '—';
    const permanent = owned.filter((g) => g.exclusivity?.type === 'Permanent').length;
    const ecosystem = owned.filter((g) => g.exclusivity?.type === 'Ecosystem (Console + PC)').length;
    const portedOut = owned.filter((g) => g.portingStatus?.portedTo?.length > 0).length;
    const upcoming = owned.filter((g) => g.upcomingInfo?.isUpcoming).length;
    return { total: owned.length, avg, permanent, ecosystem, portedOut, upcoming };
  };

  const m = Object.fromEntries(platforms.map((p) => [p.id, metricsFor(p.id)]));

  const rows = [
    { label: 'Manufacturer', val: (p) => escapeHtml(p.manufacturer) },
    { label: 'Launch Date', val: (p) => escapeHtml(p.releaseDate) },
    { label: 'Tracked Flagship Titles', val: (p) => `<strong>${m[p.id].total}</strong>` },
    { label: 'Permanent Console Exclusives', val: (p) => `<strong>${m[p.id].permanent}</strong>` },
    { label: 'Console + PC Ecosystem', val: (p) => `<strong>${m[p.id].ecosystem}</strong>` },
    { label: 'Ported to Other Platforms', val: (p) => `<strong>${m[p.id].portedOut}</strong>` },
    { label: 'Upcoming Tracked Releases', val: (p) => `<strong>${m[p.id].upcoming}</strong>` },
    { label: 'Avg. Critic Score', val: (p) => `<strong style="font-family:var(--font-mono);">${m[p.id].avg}</strong>` },
    { label: 'Subscription Service', val: (p) => `<strong>${escapeHtml(p.subscriptionService.name)}</strong>` },
    { label: 'Ecosystem Strategy', val: (p) => `<span style="font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(p.ecosystemStrategy)}</span>` }
  ];

  return `
    <div class="compare-grid">
      <div class="compare-cell label">Metric</div>
      ${platforms
        .map(
          (p) => `
        <div class="compare-cell" style="background:var(--bg-secondary);">
          <span class="badge badge-${escapeHtml(p.id)}">${escapeHtml(p.name)}</span>
        </div>`
        )
        .join('')}
      ${rows
        .map(
          (r) => `
        <div class="compare-cell label">${escapeHtml(r.label)}</div>
        ${platforms.map((p) => `<div class="compare-cell">${r.val(p)}</div>`).join('')}`
        )
        .join('')}
    </div>
  `;
}

export function bindCompareEvents(root, store, rerender) {
  root.querySelectorAll('[data-cmp-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      compareTab = btn.dataset.cmpTab;
      rerender();
    });
  });

  root.querySelectorAll('[data-cmp-slot]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const slotIdx = Number(sel.dataset.cmpSlot);
      const chosenId = e.target.value;
      const current = [...store.getState().compareList];
      if (chosenId) {
        const filtered = current.filter((id, idx) => idx !== slotIdx && id !== chosenId);
        filtered.splice(slotIdx, 0, chosenId);
        // Sync store compareList cleanly
        for (const id of [...store.getState().compareList]) {
          store.toggleCompare(id);
        }
        for (const id of filtered.slice(0, 3)) {
          store.toggleCompare(id);
        }
      } else if (current[slotIdx]) {
        store.toggleCompare(current[slotIdx]);
      }
      rerender();
    });
  });
}
