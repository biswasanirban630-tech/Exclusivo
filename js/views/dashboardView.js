import { escapeHtml, formatPrice, getExclusivityBadgeClass, getPlatformLabel } from '../api.js';
import { renderGameCard } from '../components/gameCard.js';
import { renderPlatformBarStats } from '../components/charts.js';

let spotlightIndex = 0;

export function renderDashboardView(state) {
  const { games, news, meta } = state.data;
  const featured = games.filter((g) => g.featured);
  const activeFeatured = featured[spotlightIndex % Math.max(1, featured.length)] || games[0];
  const trending = games.filter((g) => g.trending).slice(0, 4);
  const upcoming = games.filter((g) => g.upcomingInfo?.isUpcoming).slice(0, 4);
  const ports = games.filter((g) => g.portingStatus?.portedTo?.length > 0).slice(0, 4);
  const deals = games.filter((g) => (g.pricing?.discountPercent || 0) >= 30 || g.subscriptions?.gamePass?.available || g.subscriptions?.psPlus?.available).slice(0, 4);
  const latestNews = [...news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 4);

  const subCount = games.filter(
    (g) => g.subscriptions?.gamePass?.available || g.subscriptions?.psPlus?.available || g.subscriptions?.nso?.available
  ).length;
  const dealCount = games.filter((g) => (g.pricing?.discountPercent || 0) > 0).length;

  return `
    <div class="page-hero">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:center;">
        <div>
          <h1>Ultimate Gaming Exclusive Hub</h1>
          <p>
            Track permanent exclusives, timed windows, subscription catalogs, price drops, and multiplatform ports across
            <strong>Xbox Series X/S</strong>, <strong>PlayStation 5</strong>, and <strong>Nintendo Switch</strong>.
          </p>
        </div>
        <div style="text-align:right;font-size:0.78rem;color:var(--text-muted);">
          <div><strong>${escapeHtml(meta?.label || 'Curated Reference Snapshot')}</strong></div>
          <div>Snapshot Date: ${escapeHtml(meta?.lastUpdated || '2026-01-15')}</div>
        </div>
      </div>
    </div>

    <div class="stats-grid section-block">
      <div class="stat-card">
        <span class="stat-label">Tracked Titles</span>
        <span class="stat-value" style="color:var(--accent-primary);">${games.length}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Subscription Included</span>
        <span class="stat-value" style="color:var(--xbox-color);">${subCount}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Active Price Drops</span>
        <span class="stat-value" style="color:var(--purple);">${dealCount}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Upcoming Releases &amp; Ports</span>
        <span class="stat-value" style="color:var(--warning);">${games.filter((g) => g.upcomingInfo?.isUpcoming).length}</span>
      </div>
    </div>

    <section class="spotlight-grid">
      <div class="hero-spotlight">
        <div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <span class="badge badge-${escapeHtml(activeFeatured.primaryPlatform)}">${escapeHtml(getPlatformLabel(activeFeatured.primaryPlatform))}</span>
            <span class="badge ${getExclusivityBadgeClass(activeFeatured.exclusivity?.category)}">${escapeHtml(activeFeatured.exclusivity?.label)}</span>
          </div>
          <h2 style="margin:0 0 8px;font-family:var(--font-display);font-size:1.65rem;">${escapeHtml(activeFeatured.title)}</h2>
          <p style="margin:0 0 14px;color:var(--text-secondary);font-size:0.92rem;">${escapeHtml(activeFeatured.shortDescription)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <button class="btn btn-primary" type="button" data-open-game="${escapeHtml(activeFeatured.id)}">Inspect Game Intel</button>
            <span style="font-family:var(--font-mono);font-weight:800;">${escapeHtml(formatPrice(activeFeatured.pricing?.currentPrice))}</span>
            <span style="font-size:0.82rem;color:var(--text-muted);">${escapeHtml(activeFeatured.developer)}</span>
          </div>
          <div class="spotlight-dots" aria-label="Featured games selector">
            ${featured
              .map(
                (f, i) => `
              <button
                type="button"
                class="spotlight-dot ${i === spotlightIndex % featured.length ? 'active' : ''}"
                data-spotlight-index="${i}"
                aria-label="Show featured game ${escapeHtml(f.title)}"
              ></button>`
              )
              .join('')}
          </div>
        </div>
        <div class="hero-spotlight-art" style="cursor:pointer;" data-open-game="${escapeHtml(activeFeatured.id)}">
          <img src="./${escapeHtml(activeFeatured.coverImage)}" alt="${escapeHtml(activeFeatured.title)} featured cover" />
        </div>
      </div>

      ${renderPlatformBarStats(games)}
    </section>

    <section class="section-block">
      <div class="section-header">
        <div>
          <h2 class="section-title">Trending Exclusives &amp; Releases</h2>
          <p class="section-subtitle">High-interest titles with live MocTale/IMDb-style player consensus</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm" type="button" data-nav-jump="community">★ Community Ratings →</button>
          <button class="btn btn-sm" type="button" data-nav-jump="exclusives">Explore All →</button>
        </div>
      </div>
      <div class="games-grid">
        ${trending.map((g) => renderGameCard(g, state)).join('')}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <div>
          <h2 class="section-title">Recently Announced &amp; Completed Ports</h2>
          <p class="section-subtitle">Exclusives expanding to PC or rival consoles</p>
        </div>
        <button class="btn btn-sm" type="button" data-nav-jump="news">Porting News →</button>
      </div>
      <div class="games-grid">
        ${ports.map((g) => renderGameCard(g, state)).join('')}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <div>
          <h2 class="section-title">Subscription Value &amp; Deals</h2>
          <p class="section-subtitle">Included in Game Pass, PS Plus, or featuring sample discounts</p>
        </div>
        <button class="btn btn-sm" type="button" data-nav-jump="pricing">Full Pricing Matrix →</button>
      </div>
      <div class="games-grid">
        ${deals.map((g) => renderGameCard(g, state)).join('')}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <div>
          <h2 class="section-title">Upcoming Releases</h2>
          <p class="section-subtitle">Scheduled exclusive launches and upcoming console ports</p>
        </div>
        <button class="btn btn-sm" type="button" data-nav-jump="upcoming">Open Calendar →</button>
      </div>
      <div class="games-grid">
        ${upcoming.map((g) => renderGameCard(g, state)).join('')}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <div>
          <h2 class="section-title">Latest Gaming News &amp; Rumor Radar</h2>
          <p class="section-subtitle">Confirmed publisher announcements separated from industry speculation</p>
        </div>
        <button class="btn btn-sm" type="button" data-nav-jump="news">All News →</button>
      </div>
      <div class="cards-2col">
        ${latestNews
          .map(
            (n) => `
          <article class="news-card">
            <div class="news-meta-row">
              <span class="badge ${n.verificationStatus === 'Confirmed' ? 'badge-confirmed' : 'badge-rumor'}">${escapeHtml(n.verificationStatus)}</span>
              <span class="badge">${escapeHtml(n.category)}</span>
              <span>${escapeHtml(n.publishedAt)}</span>
            </div>
            <h3 style="margin:0;font-size:1.05rem;">${escapeHtml(n.title)}</h3>
            <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">${escapeHtml(n.summary)}</p>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px;">
              <a href="${escapeHtml(n.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.82rem;color:var(--accent-primary);font-weight:700;">
                Source: ${escapeHtml(n.sourceName)} ↗
              </a>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    </section>
  `;
}

export function bindDashboardEvents(root, rerender) {
  root.querySelectorAll('[data-spotlight-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      spotlightIndex = Number(btn.dataset.spotlightIndex) || 0;
      rerender();
    });
  });
}
