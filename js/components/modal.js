import {
  escapeHtml,
  formatPrice,
  getExclusivityBadgeClass,
  getPlatformLabel,
  getVerdictDistribution,
  getVerdictLabel,
  VERDICT_LIST
} from '../api.js';
import { renderPriceHistorySparkline } from './charts.js';

export function renderGameDetailModal(game, state) {
  const inWatchlist = state.watchlist.includes(game.id);
  const inFavorites = state.favorites.includes(game.id);
  const inCompare = state.compareList.includes(game.id);
  const targetPrice = state.priceTargets[game.id] ?? '';
  const exclClass = getExclusivityBadgeClass(game.exclusivity?.category);
  const discount = game.pricing?.discountPercent || 0;

  const gp = game.subscriptions?.gamePass;
  const psp = game.subscriptions?.psPlus;
  const nso = game.subscriptions?.nso;

  const ratingSummary = state.data.ratings?.[game.id] || {
    counts: { enjoyed: 0, intense: 0, timepass: 0, skip: 0 },
    totalVotes: 0,
    topVerdict: 'enjoyed',
    communityScore: 0,
    reviews: []
  };
  const dist = getVerdictDistribution(ratingSummary);
  const userRating = state.userRatings?.[game.id];
  const activeVerdict = userRating?.verdict || '';

  return `
    <div class="modal-grid">
      <div>
        <div class="modal-cover">
          <img src="./${escapeHtml(game.coverImage)}" alt="${escapeHtml(game.title)} cover" />
        </div>
        <div style="display:grid;gap:8px;margin-top:14px;">
          <button class="btn ${inWatchlist ? 'btn-primary' : ''}" type="button" data-modal-action="watchlist" data-game-id="${escapeHtml(game.id)}">
            ${inWatchlist ? '★ In Watchlist' : '☆ Add to Watchlist'}
          </button>
          <button class="btn" type="button" data-modal-action="favorite" data-game-id="${escapeHtml(game.id)}">
            ${inFavorites ? '♥ Favorited' : '♡ Add to Favorites'}
          </button>
          <button class="btn" type="button" data-modal-action="compare" data-game-id="${escapeHtml(game.id)}">
            ${inCompare ? '⇄ Remove from Compare' : '⇄ Add to Compare'}
          </button>
          ${
            game.upcomingInfo?.trailerUrl
              ? `<a class="btn" href="${escapeHtml(game.upcomingInfo.trailerUrl)}" target="_blank" rel="noopener noreferrer">▶ Watch Trailer Search</a>`
              : ''
          }
        </div>
      </div>

      <div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <span class="badge badge-${escapeHtml(game.primaryPlatform)}">${escapeHtml(getPlatformLabel(game.primaryPlatform))}</span>
          <span class="badge ${exclClass}">${escapeHtml(game.exclusivity?.label)}</span>
          <span class="badge badge-verdict-${escapeHtml(ratingSummary.topVerdict)}">
            Community: ${escapeHtml(getVerdictLabel(ratingSummary.topVerdict))} (${ratingSummary.communityScore}/10)
          </span>
          ${discount > 0 ? `<span class="badge badge-discount">Save ${discount}%</span>` : ''}
        </div>

        <h2 id="modal-title" style="margin:0 0 8px;font-family:var(--font-display);font-size:1.75rem;">${escapeHtml(game.title)}</h2>
        <p style="margin:0 0 14px;color:var(--text-secondary);">${escapeHtml(game.shortDescription)}</p>

        <div class="surface-card" style="margin-bottom:16px;padding:16px;border-color:var(--border-strong);">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-family:var(--font-display);font-size:1.08rem;">Rate This Game (MocTale / IMDb Meter)</h3>
              <div style="font-size:0.78rem;color:var(--text-muted);">
                ${ratingSummary.totalVotes} total votes · Community Index: <strong>${ratingSummary.communityScore}/10</strong>
              </div>
            </div>
            <span class="badge badge-verdict-${escapeHtml(ratingSummary.topVerdict)}">
              Top Verdict: ${escapeHtml(getVerdictLabel(ratingSummary.topVerdict))}
            </span>
          </div>

          <div class="verdict-meter" style="height:10px;margin-bottom:10px;">
            <span class="verdict-seg-enjoyed" style="width:${dist.enjoyedPct}%"></span>
            <span class="verdict-seg-intense" style="width:${dist.intensePct}%"></span>
            <span class="verdict-seg-timepass" style="width:${dist.timepassPct}%"></span>
            <span class="verdict-seg-skip" style="width:${dist.skipPct}%"></span>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:0.76rem;color:var(--text-secondary);margin-bottom:14px;">
            <span>● Enjoyed: <strong>${dist.enjoyedPct}%</strong> (${ratingSummary.counts.enjoyed})</span>
            <span>● Intense: <strong>${dist.intensePct}%</strong> (${ratingSummary.counts.intense})</span>
            <span>● Timepass: <strong>${dist.timepassPct}%</strong> (${ratingSummary.counts.timepass})</span>
            <span>● Skip It: <strong>${dist.skipPct}%</strong> (${ratingSummary.counts.skip})</span>
          </div>

          <div class="verdict-btn-grid" style="margin-bottom:12px;">
            ${VERDICT_LIST.map(
              (v) => `
              <button
                type="button"
                class="verdict-btn ${activeVerdict === v.id ? `active-${v.id}` : ''}"
                data-rate-verdict="${escapeHtml(v.id)}"
                data-game-id="${escapeHtml(game.id)}"
                title="${escapeHtml(v.hint)}"
              >
                <span style="font-size:1.05rem;">${v.icon}</span>
                <span>${escapeHtml(v.label)}</span>
              </button>`
            ).join('')}
          </div>

          <form id="community-review-form" data-game-id="${escapeHtml(game.id)}" style="display:grid;gap:8px;">
            <div style="display:grid;grid-template-columns:150px 1fr auto;gap:8px;">
              <input
                type="text"
                name="author"
                maxlength="32"
                value="${escapeHtml(userRating?.author || '')}"
                placeholder="Your Name"
                aria-label="Reviewer display name"
                style="height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-secondary);font-size:0.84rem;"
              />
              <input
                type="text"
                name="comment"
                maxlength="280"
                value="${escapeHtml(userRating?.comment || '')}"
                placeholder="Optional quick review (e.g. Combat feels incredible, worth Game Pass...)"
                aria-label="Short game review"
                style="height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-secondary);font-size:0.84rem;"
              />
              <button class="btn btn-sm btn-primary" type="submit">Post Take</button>
            </div>
          </form>

          ${
            ratingSummary.reviews?.length
              ? `<div style="display:grid;gap:8px;margin-top:12px;max-height:190px;overflow-y:auto;">
                  ${ratingSummary.reviews
                    .slice(0, 6)
                    .map(
                      (rev) => `
                    <div class="review-item">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                        <div style="display:flex;align-items:center;gap:6px;">
                          <strong>${escapeHtml(rev.author)}</strong>
                          <span class="badge badge-verdict-${escapeHtml(rev.verdict)}">${escapeHtml(getVerdictLabel(rev.verdict))}</span>
                        </div>
                        <span style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(String(rev.createdAt || '').slice(0, 10))}</span>
                      </div>
                      <div style="color:var(--text-secondary);">${escapeHtml(rev.comment)}</div>
                    </div>`
                    )
                    .join('')}
                </div>`
              : ''
          }
        </div>

        <div class="detail-kv-grid">
          <div class="detail-kv"><span>Developer</span><strong>${escapeHtml(game.developer)}</strong></div>
          <div class="detail-kv"><span>Publisher</span><strong>${escapeHtml(game.publisher)}</strong></div>
          <div class="detail-kv"><span>Supported Platforms</span><strong>${escapeHtml((game.supportedPlatforms || []).join(', '))}</strong></div>
          <div class="detail-kv"><span>Release Date</span><strong>${escapeHtml(game.releaseDate || 'TBA')}</strong></div>
          <div class="detail-kv">
            <span>Current / Original Price</span>
            <strong>${escapeHtml(formatPrice(game.pricing?.currentPrice))} ${
              discount > 0 ? `<small style="text-decoration:line-through;color:var(--text-muted);">${escapeHtml(formatPrice(game.pricing?.originalPrice))}</small>` : ''
            }</strong>
          </div>
          <div class="detail-kv"><span>Genres</span><strong>${escapeHtml((game.genres || []).join(', '))}</strong></div>
          <div class="detail-kv"><span>Critic / Curated Score</span><strong>${game.rating ? `${game.rating} / 100` : 'Pending Release'}</strong></div>
          <div class="detail-kv"><span>Availability Status</span><strong>${escapeHtml(game.availabilityStatus)}</strong></div>
          <div class="detail-kv"><span>Formats</span><strong>${game.pricing?.digitalAvailable ? 'Digital' : ''}${game.pricing?.digitalAvailable && game.pricing?.physicalAvailable ? ' & ' : ''}${game.pricing?.physicalAvailable ? 'Physical' : ''}</strong></div>
          <div class="detail-kv"><span>Porting Status</span><strong>${escapeHtml(game.portingStatus?.status)}</strong></div>
        </div>

        <div class="surface-card" style="margin-bottom:14px;padding:14px 16px;">
          <h4 style="margin:0 0 8px;">Exclusivity &amp; Porting Intel</h4>
          <p style="margin:0 0 6px;font-size:0.88rem;color:var(--text-secondary);">${escapeHtml(game.exclusivity?.note)}</p>
          <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">
            <strong>Origin:</strong> ${escapeHtml(game.portingStatus?.originalPlatform)}
            ${game.portingStatus?.portedTo?.length ? ` · <strong>Ported To:</strong> ${escapeHtml(game.portingStatus.portedTo.join(', '))}` : ''}
            · ${escapeHtml(game.portingStatus?.details)}
          </p>
        </div>

        <div class="surface-card" style="margin-bottom:14px;padding:14px 16px;">
          <h4 style="margin:0 0 10px;">Subscription Availability</h4>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;font-size:0.84rem;">
            <div class="detail-kv">
              <span>Xbox Game Pass</span>
              <strong style="color:${gp?.available ? 'var(--xbox-color)' : 'var(--text-muted)'};">${gp?.available ? gp.tiers.join(', ') : 'Not Included'}</strong>
              <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">${escapeHtml(gp?.note || '')}</div>
            </div>
            <div class="detail-kv">
              <span>PlayStation Plus</span>
              <strong style="color:${psp?.available ? 'var(--ps-color)' : 'var(--text-muted)'};">${psp?.available ? psp.tiers.join(', ') : 'Not Included'}</strong>
              <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">${escapeHtml(psp?.note || '')}</div>
            </div>
            <div class="detail-kv">
              <span>Nintendo Switch Online</span>
              <strong style="color:${nso?.available ? 'var(--nintendo-color)' : 'var(--text-muted)'};">${nso?.available ? nso.tiers.join(', ') : 'Not Included'}</strong>
              <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">${escapeHtml(nso?.note || '')}</div>
            </div>
          </div>
        </div>

        <div class="cards-2col">
          <div class="surface-card" style="padding:14px 16px;">
            <h4 style="margin:0 0 8px;">Upcoming / Update Info</h4>
            <div style="font-size:0.85rem;color:var(--text-secondary);">
              <div><strong>Status:</strong> ${escapeHtml(game.upcomingInfo?.releaseStatus)}</div>
              <div><strong>Window:</strong> ${escapeHtml(game.upcomingInfo?.expectedDate)}</div>
              <div><strong>Pre-Order:</strong> ${game.upcomingInfo?.preOrderAvailable ? 'Open' : 'N/A'}</div>
              <p style="margin:6px 0 0;color:var(--text-muted);">${escapeHtml(game.upcomingInfo?.details)}</p>
            </div>
          </div>

          <div class="surface-card" style="padding:14px 16px;">
            <h4 style="margin:0 0 8px;">Price Tracking &amp; Alert</h4>
            ${renderPriceHistorySparkline(game.pricing?.priceHistory || [])}
            <form id="price-target-form" data-game-id="${escapeHtml(game.id)}" style="display:flex;gap:8px;margin-top:10px;align-items:center;">
              <input
                type="number"
                step="0.01"
                min="1"
                name="targetPrice"
                value="${escapeHtml(targetPrice)}"
                placeholder="Target USD (e.g. 29.99)"
                aria-label="Set target alert price"
                style="flex:1;height:34px;padding:0 10px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-secondary);"
              />
              <button class="btn btn-sm btn-primary" type="submit">Set Alert</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;
}
