import { escapeHtml } from '../api.js';
import { renderGameCard } from '../components/gameCard.js';

let activeTab = 'exclusives';

export function renderPlatformView(state, platformId) {
  const { platforms, games } = state.data;
  const platform = platforms.find((p) => p.id === platformId) || platforms[0];
  if (!platform) return '<div class="empty-state">Platform data unavailable.</div>';

  const platformGames = games.filter((g) => {
    if (platformId === 'xbox') return g.supportedPlatforms.some((s) => s.includes('Xbox'));
    if (platformId === 'playstation') return g.supportedPlatforms.some((s) => s.includes('PlayStation'));
    return g.supportedPlatforms.some((s) => s.includes('Nintendo'));
  });

  const exclusiveGames = platformGames.filter((g) => g.primaryPlatform === platformId && g.exclusivity?.category !== 'previously-exclusive');
  const upcomingGames = platformGames.filter((g) => g.upcomingInfo?.isUpcoming);
  const popularGames = [...platformGames].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 8);

  const visibleGames =
    activeTab === 'upcoming' ? upcomingGames : activeTab === 'popular' ? popularGames : exclusiveGames;

  const hardwareEntries = Object.entries(platform.hardwareSummary || {});

  return `
    <div class="platform-banner ${escapeHtml(platform.id)}">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;align-items:flex-start;">
        <div>
          <span class="badge badge-${escapeHtml(platform.id)}" style="margin-bottom:10px;">${escapeHtml(platform.manufacturer)} · Launched ${escapeHtml(platform.releaseDate)}</span>
          <h1 style="margin:0 0 8px;font-family:var(--font-display);font-size:2rem;">${escapeHtml(platform.name)}</h1>
          <p style="margin:0;color:var(--text-secondary);max-width:70ch;">${escapeHtml(platform.tagline)}</p>
        </div>
        <div class="stat-card" style="min-width:190px;">
          <span class="stat-label">Platform Exclusives</span>
          <span class="stat-value" style="color:${escapeHtml(platform.accentHex)};">${exclusiveGames.length}</span>
          <span style="font-size:0.75rem;color:var(--text-muted);">${upcomingGames.length} upcoming tracked</span>
        </div>
      </div>
    </div>

    <div class="cards-2col section-block">
      <div class="surface-card">
        <h3 style="margin:0 0 10px;font-family:var(--font-display);">Platform Identity &amp; Hardware</h3>
        <p style="margin:0 0 12px;font-size:0.88rem;color:var(--text-secondary);">${escapeHtml(platform.ecosystemStrategy)}</p>
        <div style="display:grid;gap:8px;">
          ${hardwareEntries
            .map(
              ([k, v]) => `
            <div class="detail-kv">
              <span>${escapeHtml(k)}</span>
              <strong style="font-size:0.83rem;">${escapeHtml(v)}</strong>
            </div>`
            )
            .join('')}
        </div>
        <ul style="margin:12px 0 0;padding-left:18px;font-size:0.85rem;color:var(--text-secondary);">
          ${platform.strengths.map((s) => `<li style="margin-bottom:4px;">${escapeHtml(s)}</li>`).join('')}
        </ul>
      </div>

      <div class="surface-card">
        <h3 style="margin:0 0 10px;font-family:var(--font-display);">${escapeHtml(platform.subscriptionService.name)} Tiers</h3>
        <div style="display:grid;gap:10px;">
          ${platform.subscriptionService.tiers
            .map(
              (tier) => `
            <div class="detail-kv" style="display:flex;justify-content:space-between;gap:12px;align-items:center;">
              <div>
                <strong style="display:block;margin-bottom:2px;">${escapeHtml(tier.name)}</strong>
                <div style="font-size:0.8rem;color:var(--text-secondary);">${escapeHtml(tier.highlights)}</div>
              </div>
              <span style="font-family:var(--font-mono);font-weight:800;white-space:nowrap;color:${escapeHtml(platform.accentHex)};">
                ${tier.monthlyUsd ? `$${tier.monthlyUsd}/mo` : `$${tier.annualUsd}/yr`}
              </span>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </div>

    <div class="tabs" role="tablist" aria-label="${escapeHtml(platform.name)} sections">
      <button class="tab-btn ${activeTab === 'exclusives' ? 'active' : ''}" type="button" data-plat-tab="exclusives">
        Exclusive Catalog (${exclusiveGames.length})
      </button>
      <button class="tab-btn ${activeTab === 'upcoming' ? 'active' : ''}" type="button" data-plat-tab="upcoming">
        Upcoming Releases (${upcomingGames.length})
      </button>
      <button class="tab-btn ${activeTab === 'popular' ? 'active' : ''}" type="button" data-plat-tab="popular">
        Top-Rated &amp; Popular (${popularGames.length})
      </button>
    </div>

    ${
      visibleGames.length
        ? `<div class="games-grid">${visibleGames.map((g) => renderGameCard(g, state)).join('')}</div>`
        : `<div class="empty-state">No games match this tab for ${escapeHtml(platform.name)}.</div>`
    }
  `;
}

export function bindPlatformEvents(root, rerender) {
  root.querySelectorAll('[data-plat-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.platTab;
      rerender();
    });
  });
}
