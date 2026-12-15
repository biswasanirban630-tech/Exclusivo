import { escapeHtml, formatPrice } from '../api.js';
import { renderGameCard } from '../components/gameCard.js';

export function renderLibraryView(state) {
  const { games } = state.data;
  const watchlistGames = state.watchlist.map((id) => games.find((g) => g.id === id)).filter(Boolean);
  const favoriteGames = state.favorites.map((id) => games.find((g) => g.id === id)).filter(Boolean);
  const recentGames = state.recentlyViewed.map((id) => games.find((g) => g.id === id)).filter(Boolean);

  const trackedPriceEntries = Object.entries(state.priceTargets)
    .map(([id, target]) => ({ game: games.find((g) => g.id === id), target }))
    .filter((entry) => entry.game);

  const triggeredCount = trackedPriceEntries.filter(
    (e) => (e.game.pricing?.currentPrice ?? 999) <= e.target
  ).length;

  return `
    <div class="page-hero">
      <h1>My Personal Library &amp; Price Tracker</h1>
      <p>
        Your watchlist, favorite games, custom target-price alerts, and recently viewed titles are saved automatically in LocalStorage.
      </p>
    </div>

    <div class="stats-grid section-block">
      <div class="stat-card">
        <span class="stat-label">Watchlist Games</span>
        <span class="stat-value" style="color:var(--accent-primary);">${watchlistGames.length}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Favorites</span>
        <span class="stat-value" style="color:#f43f5e;">${favoriteGames.length}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Active Price Alerts</span>
        <span class="stat-value" style="color:var(--warning);">${trackedPriceEntries.length}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Target Prices Met</span>
        <span class="stat-value" style="color:var(--success);">${triggeredCount}</span>
      </div>
    </div>

    <section class="section-block">
      <div class="section-header">
        <div>
          <h2 class="section-title">Price Tracking Alerts</h2>
          <p class="section-subtitle">Monitor target prices against the current curated store snapshot</p>
        </div>
      </div>

      ${
        trackedPriceEntries.length
          ? `<div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Game</th>
                    <th>Current Price</th>
                    <th>Your Target</th>
                    <th>Alert Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${trackedPriceEntries
                    .map(({ game, target }) => {
                      const current = game.pricing?.currentPrice ?? 0;
                      const met = current <= target;
                      return `
                        <tr>
                          <td><strong style="cursor:pointer;color:var(--accent-primary);" data-open-game="${escapeHtml(game.id)}">${escapeHtml(game.title)}</strong></td>
                          <td style="font-family:var(--font-mono);font-weight:700;">${escapeHtml(formatPrice(current))}</td>
                          <td style="font-family:var(--font-mono);">${escapeHtml(formatPrice(target))}</td>
                          <td>
                            <span class="badge ${met ? 'badge-confirmed' : 'badge-timed'}">
                              ${met ? 'Target Reached!' : `$${(current - target).toFixed(2)} above target`}
                            </span>
                          </td>
                          <td style="display:flex;gap:6px;">
                            <button class="btn btn-sm" type="button" data-open-game="${escapeHtml(game.id)}">Edit</button>
                            <button class="btn btn-sm" type="button" data-clear-target="${escapeHtml(game.id)}">Remove</button>
                          </td>
                        </tr>`;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>`
          : '<div class="empty-state">No price alerts configured yet. Open any game and set a target price.</div>'
      }
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Personal Watchlist (${watchlistGames.length})</h2>
      </div>
      ${
        watchlistGames.length
          ? `<div class="games-grid">${watchlistGames.map((g) => renderGameCard(g, state)).join('')}</div>`
          : '<div class="empty-state">Your watchlist is empty. Click ★ on any game card to add it.</div>'
      }
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Favorite Games (${favoriteGames.length})</h2>
      </div>
      ${
        favoriteGames.length
          ? `<div class="games-grid">${favoriteGames.map((g) => renderGameCard(g, state)).join('')}</div>`
          : '<div class="empty-state">No favorites yet. Click ♥ on any game card to mark a favorite.</div>'
      }
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Recently Viewed (${recentGames.length})</h2>
      </div>
      ${
        recentGames.length
          ? `<div class="games-grid">${recentGames.map((g) => renderGameCard(g, state)).join('')}</div>`
          : '<div class="empty-state">Open any game card to inspect its details and populate your recently viewed history.</div>'
      }
    </section>
  `;
}

export function bindLibraryEvents(root, store, rerender) {
  root.querySelectorAll('[data-clear-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.setPriceTarget(btn.dataset.clearTarget, null);
      rerender();
    });
  });
}
