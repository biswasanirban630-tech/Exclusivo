import {
  escapeHtml,
  getPlatformLabel,
  getVerdictDistribution,
  getVerdictLabel,
  VERDICT_LIST
} from '../api.js';

let verdictFilter = 'all';
let sortMode = 'score-desc';

export function renderCommunityView(state) {
  const { games, ratings } = state.data;
  const userRatings = state.userRatings || {};

  const enriched = games.map((g) => {
    const r = ratings?.[g.id] || {
      counts: { enjoyed: 0, intense: 0, timepass: 0, skip: 0 },
      totalVotes: 0,
      topVerdict: 'enjoyed',
      communityScore: 0,
      reviews: []
    };
    const dist = getVerdictDistribution(r);
    return { game: g, r, dist, userVote: userRatings[g.id]?.verdict || null };
  });

  const filtered = enriched.filter((item) => {
    if (verdictFilter === 'my-votes') return Boolean(item.userVote);
    if (verdictFilter !== 'all') return item.r.topVerdict === verdictFilter;
    return true;
  });

  filtered.sort((a, b) => {
    if (sortMode === 'votes-desc') return b.r.totalVotes - a.r.totalVotes;
    if (sortMode === 'enjoyed-desc') return b.dist.enjoyedPct - a.dist.enjoyedPct;
    if (sortMode === 'intense-desc') return b.dist.intensePct - a.dist.intensePct;
    return b.r.communityScore - a.r.communityScore || b.r.totalVotes - a.r.totalVotes;
  });

  const totalCommunityVotes = enriched.reduce((sum, item) => sum + item.r.totalVotes, 0);
  const myVotesCount = Object.keys(userRatings).length;

  return `
    <div class="page-hero">
      <h1>Community Ratings &amp; Verdict Leaderboard</h1>
      <p>
        IMDb &amp; MocTale-inspired player consensus across all ${games.length} games. Vote <strong>Enjoyed</strong>,
        <strong>Intense</strong>, <strong>Timepass</strong>, or <strong>Skip It</strong> directly from the table or any game card.
      </p>
    </div>

    <div class="stats-grid section-block">
      <div class="stat-card">
        <span class="stat-label">Total Community Votes</span>
        <span class="stat-value" style="color:var(--accent-primary);">${totalCommunityVotes.toLocaleString()}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Your Rated Games</span>
        <span class="stat-value" style="color:var(--success);">${myVotesCount}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Top "Enjoyed" Titles</span>
        <span class="stat-value" style="color:#34d399;">${enriched.filter((x) => x.r.topVerdict === 'enjoyed').length}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Top "Intense" Titles</span>
        <span class="stat-value" style="color:#c084fc;">${enriched.filter((x) => x.r.topVerdict === 'intense').length}</span>
      </div>
    </div>

    <div class="filter-bar">
      <div class="filter-field">
        <label for="comm-verdict-filter">Filter by Consensus</label>
        <select id="comm-verdict-filter">
          <option value="all" ${verdictFilter === 'all' ? 'selected' : ''}>All Games</option>
          <option value="my-votes" ${verdictFilter === 'my-votes' ? 'selected' : ''}>My Rated Games (${myVotesCount})</option>
          <option value="enjoyed" ${verdictFilter === 'enjoyed' ? 'selected' : ''}>Enjoyed Consensus</option>
          <option value="intense" ${verdictFilter === 'intense' ? 'selected' : ''}>Intense Consensus</option>
          <option value="timepass" ${verdictFilter === 'timepass' ? 'selected' : ''}>Timepass Consensus</option>
          <option value="skip" ${verdictFilter === 'skip' ? 'selected' : ''}>Skip It Consensus</option>
        </select>
      </div>
      <div class="filter-field">
        <label for="comm-sort-select">Rank By</label>
        <select id="comm-sort-select">
          <option value="score-desc" ${sortMode === 'score-desc' ? 'selected' : ''}>Highest Community Score (IMDb)</option>
          <option value="votes-desc" ${sortMode === 'votes-desc' ? 'selected' : ''}>Most Voted</option>
          <option value="enjoyed-desc" ${sortMode === 'enjoyed-desc' ? 'selected' : ''}>Highest Enjoyed %</option>
          <option value="intense-desc" ${sortMode === 'intense-desc' ? 'selected' : ''}>Highest Intense %</option>
        </select>
      </div>
    </div>

    ${
      filtered.length
        ? `<div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Game</th>
                  <th>Community Score</th>
                  <th>Consensus Meter</th>
                  <th>Quick Rate (Enjoyed / Intense / Timepass / Skip It)</th>
                </tr>
              </thead>
              <tbody>
                ${filtered
                  .map(
                    ({ game, r, dist, userVote }, idx) => `
                  <tr>
                    <td style="font-family:var(--font-mono);font-weight:800;color:var(--text-muted);">${idx + 1}</td>
                    <td>
                      <div style="display:flex;align-items:center;gap:10px;min-width:190px;">
                        <img
                          src="./${escapeHtml(game.coverImage)}"
                          alt="${escapeHtml(game.title)}"
                          style="width:42px;height:56px;object-fit:cover;border-radius:6px;cursor:pointer;"
                          data-open-game="${escapeHtml(game.id)}"
                        />
                        <div>
                          <strong style="cursor:pointer;color:var(--accent-primary);" data-open-game="${escapeHtml(game.id)}">${escapeHtml(game.title)}</strong>
                          <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(getPlatformLabel(game.primaryPlatform))}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style="display:flex;flex-direction:column;gap:4px;">
                        <strong style="font-family:var(--font-mono);font-size:1rem;">★ ${r.communityScore}/10</strong>
                        <span class="badge badge-verdict-${escapeHtml(r.topVerdict)}">${escapeHtml(getVerdictLabel(r.topVerdict))}</span>
                      </div>
                    </td>
                    <td style="min-width:190px;">
                      <div class="verdict-meter" style="height:8px;margin-bottom:6px;">
                        <span class="verdict-seg-enjoyed" style="width:${dist.enjoyedPct}%"></span>
                        <span class="verdict-seg-intense" style="width:${dist.intensePct}%"></span>
                        <span class="verdict-seg-timepass" style="width:${dist.timepassPct}%"></span>
                        <span class="verdict-seg-skip" style="width:${dist.skipPct}%"></span>
                      </div>
                      <div style="font-size:0.72rem;color:var(--text-muted);">
                        ${dist.enjoyedPct}% Enjoyed · ${dist.intensePct}% Intense · ${r.totalVotes} votes
                      </div>
                    </td>
                    <td>
                      <div style="display:flex;flex-wrap:wrap;gap:6px;">
                        ${VERDICT_LIST.map(
                          (v) => `
                          <button
                            type="button"
                            class="btn btn-sm ${userVote === v.id ? `verdict-btn active-${v.id}` : ''}"
                            data-quick-verdict="${escapeHtml(v.id)}"
                            data-game-id="${escapeHtml(game.id)}"
                            style="padding:5px 9px;"
                          >
                            ${v.icon} ${escapeHtml(v.label)}
                          </button>`
                        ).join('')}
                      </div>
                    </td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
        : '<div class="empty-state">No games match this community filter yet. Rate any game to see it under My Rated Games.</div>'
    }
  `;
}

export function bindCommunityEvents(root, rerender) {
  root.querySelector('#comm-verdict-filter')?.addEventListener('change', (e) => {
    verdictFilter = e.target.value;
    rerender();
  });
  root.querySelector('#comm-sort-select')?.addEventListener('change', (e) => {
    sortMode = e.target.value;
    rerender();
  });
}
