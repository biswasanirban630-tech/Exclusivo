import {
  escapeHtml,
  formatPrice,
  getExclusivityBadgeClass,
  getPlatformLabel,
  getSubscriptionSummary,
  getVerdictDistribution,
  getVerdictLabel
} from '../api.js';

export function renderGameCard(game, state) {
  const inWatchlist = state.watchlist.includes(game.id);
  const inFavorites = state.favorites.includes(game.id);
  const inCompare = state.compareList.includes(game.id);
  const subs = getSubscriptionSummary(game);
  const discount = game.pricing?.discountPercent || 0;
  const ratingText = game.rating ? `${game.rating}` : 'TBA';
  const ratingClass = game.rating >= 90 ? 'high' : '';
  const exclClass = getExclusivityBadgeClass(game.exclusivity?.category);

  const ratingSummary = state.data.ratings?.[game.id];
  const topVerdict = ratingSummary?.topVerdict || 'enjoyed';
  const communityScore = ratingSummary?.communityScore ? `${ratingSummary.communityScore}/10` : '—';
  const totalVotes = ratingSummary?.totalVotes || 0;
  const dist = getVerdictDistribution(ratingSummary);
  const userVerdict = state.userRatings?.[game.id]?.verdict;

  const subHtml = subs.length
    ? subs.map((s) => `<span class="sub-pill ${s.key}" title="${escapeHtml(s.tiers.join(', '))}">${escapeHtml(s.label)}</span>`).join('')
    : `<span class="sub-pill">${escapeHtml(game.availabilityStatus)}</span>`;

  return `
    <article class="game-card platform-${escapeHtml(game.primaryPlatform)}" data-game-id="${escapeHtml(game.id)}" tabindex="0" aria-label="${escapeHtml(game.title)}">
      <div class="game-cover-wrap">
        <img src="./${escapeHtml(game.coverImage)}" alt="${escapeHtml(game.title)} cover art" loading="lazy" />
        <div class="cover-top-bar">
          <span class="badge badge-${escapeHtml(game.primaryPlatform)}">${escapeHtml(getPlatformLabel(game.primaryPlatform))}</span>
          <div style="display:flex;gap:6px;align-items:center;">
            ${discount > 0 ? `<span class="badge badge-discount">-${discount}%</span>` : ''}
            <span class="rating-pill ${ratingClass}" title="Critic / Curated Score">${escapeHtml(ratingText)}</span>
          </div>
        </div>
        <div class="cover-actions">
          <button
            class="card-action-btn ${inWatchlist ? 'active' : ''}"
            type="button"
            data-action="watchlist"
            data-game-id="${escapeHtml(game.id)}"
            title="${inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}"
            aria-label="Toggle watchlist for ${escapeHtml(game.title)}"
          >★</button>
          <button
            class="card-action-btn ${inFavorites ? 'fav-active' : ''}"
            type="button"
            data-action="favorite"
            data-game-id="${escapeHtml(game.id)}"
            title="${inFavorites ? 'Remove from Favorites' : 'Add to Favorites'}"
            aria-label="Toggle favorite for ${escapeHtml(game.title)}"
          >♥</button>
          <button
            class="card-action-btn ${inCompare ? 'active' : ''}"
            type="button"
            data-action="compare"
            data-game-id="${escapeHtml(game.id)}"
            title="${inCompare ? 'Remove from Compare' : 'Add to Compare (max 3)'}"
            aria-label="Toggle compare for ${escapeHtml(game.title)}"
          >⇄</button>
        </div>
      </div>

      <div class="game-card-body">
        <div class="game-card-tags">
          <span class="badge ${exclClass}">${escapeHtml(game.exclusivity?.type || 'Exclusive')}</span>
          <span class="badge badge-verdict-${escapeHtml(topVerdict)}" title="MocTale Community Consensus">
            ${escapeHtml(getVerdictLabel(topVerdict))} · ${escapeHtml(communityScore)}
          </span>
          ${userVerdict ? `<span class="badge" title="Your Rating">You: ${escapeHtml(getVerdictLabel(userVerdict))}</span>` : ''}
        </div>

        <h3 class="game-card-title">${escapeHtml(game.title)}</h3>
        <div class="game-card-meta">
          ${escapeHtml(game.developer)} · ${escapeHtml((game.supportedPlatforms || []).join(', '))}
        </div>

        <div title="Community Meter: ${dist.enjoyedPct}% Enjoyed · ${dist.intensePct}% Intense · ${dist.timepassPct}% Timepass · ${dist.skipPct}% Skip It (${totalVotes} votes)">
          <div class="verdict-meter">
            <span class="verdict-seg-enjoyed" style="width:${dist.enjoyedPct}%"></span>
            <span class="verdict-seg-intense" style="width:${dist.intensePct}%"></span>
            <span class="verdict-seg-timepass" style="width:${dist.timepassPct}%"></span>
            <span class="verdict-seg-skip" style="width:${dist.skipPct}%"></span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-muted);margin-top:4px;">
            <span>${totalVotes} community votes</span>
            <span>${dist.enjoyedPct + dist.intensePct}% Recommend</span>
          </div>
        </div>

        <div class="game-card-footer">
          <div class="price-block">
            <span class="price-current">${escapeHtml(formatPrice(game.pricing?.currentPrice))}</span>
            ${discount > 0 ? `<span class="price-original">${escapeHtml(formatPrice(game.pricing?.originalPrice))}</span>` : ''}
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;">
            ${subHtml}
          </div>
        </div>
      </div>
    </article>
  `;
}
