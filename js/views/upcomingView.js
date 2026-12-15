import { escapeHtml, getPlatformLabel } from '../api.js';

let upPlatform = 'all';
let upMonth = 'all';

export function renderUpcomingView(state) {
  const { games } = state.data;
  const upcoming = games
    .filter((g) => g.upcomingInfo?.isUpcoming)
    .sort((a, b) => (a.upcomingInfo?.releaseMonth || '').localeCompare(b.upcomingInfo?.releaseMonth || ''));

  const months = Array.from(new Set(upcoming.map((g) => g.upcomingInfo?.releaseMonth).filter(Boolean))).sort();

  const filtered = upcoming.filter((g) => {
    if (upPlatform !== 'all') {
      if (upPlatform === 'xbox' && !g.supportedPlatforms.some((p) => p.includes('Xbox'))) return false;
      if (upPlatform === 'playstation' && !g.supportedPlatforms.some((p) => p.includes('PlayStation'))) return false;
      if (upPlatform === 'nintendo' && !g.supportedPlatforms.some((p) => p.includes('Nintendo'))) return false;
    }
    if (upMonth !== 'all' && g.upcomingInfo?.releaseMonth !== upMonth) return false;
    return true;
  });

  return `
    <div class="page-hero">
      <h1>Upcoming Releases &amp; Port Calendar</h1>
      <p>
        Track upcoming console exclusives and major platform ports with expected windows, pre-order status, developers, and trailers.
      </p>
    </div>

    <div class="filter-bar">
      <div class="filter-field">
        <label for="up-platform-select">Filter by Platform</label>
        <select id="up-platform-select">
          <option value="all" ${upPlatform === 'all' ? 'selected' : ''}>All Platforms</option>
          <option value="xbox" ${upPlatform === 'xbox' ? 'selected' : ''}>Xbox Series X/S</option>
          <option value="playstation" ${upPlatform === 'playstation' ? 'selected' : ''}>PlayStation 5</option>
          <option value="nintendo" ${upPlatform === 'nintendo' ? 'selected' : ''}>Nintendo Switch</option>
        </select>
      </div>
      <div class="filter-field">
        <label for="up-month-select">Filter by Release Month</label>
        <select id="up-month-select">
          <option value="all" ${upMonth === 'all' ? 'selected' : ''}>All Months</option>
          ${months
            .map((m) => `<option value="${escapeHtml(m)}" ${upMonth === m ? 'selected' : ''}>${escapeHtml(m)}</option>`)
            .join('')}
        </select>
      </div>
    </div>

    ${
      filtered.length
        ? `<div style="display:grid;gap:14px;">
            ${filtered
              .map(
                (g) => `
              <article class="calendar-card">
                <div class="calendar-thumb" style="cursor:pointer;" data-open-game="${escapeHtml(g.id)}">
                  <img src="./${escapeHtml(g.coverImage)}" alt="${escapeHtml(g.title)}" />
                </div>
                <div>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                    <span class="badge badge-${escapeHtml(g.primaryPlatform)}">${escapeHtml(getPlatformLabel(g.primaryPlatform))}</span>
                    <span class="badge badge-timed">${escapeHtml(g.upcomingInfo.expectedDate)}</span>
                    <span class="badge ${g.upcomingInfo.preOrderAvailable ? 'badge-confirmed' : ''}">
                      ${g.upcomingInfo.preOrderAvailable ? 'Pre-Order Open' : 'Pre-Order Closed / TBA'}
                    </span>
                  </div>
                  <h3 style="margin:0 0 4px;font-family:var(--font-display);cursor:pointer;" data-open-game="${escapeHtml(g.id)}">${escapeHtml(g.title)}</h3>
                  <div style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:6px;">
                    <strong>Developer:</strong> ${escapeHtml(g.developer)} · <strong>Platforms:</strong> ${escapeHtml(g.supportedPlatforms.join(', '))}
                  </div>
                  <div style="font-size:0.82rem;color:var(--text-muted);">
                    <strong>Status:</strong> ${escapeHtml(g.upcomingInfo.releaseStatus)} — ${escapeHtml(g.upcomingInfo.details)}
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;min-width:155px;">
                  <button class="btn btn-primary btn-sm" type="button" data-open-game="${escapeHtml(g.id)}">View Details</button>
                  <a class="btn btn-sm" href="${escapeHtml(g.upcomingInfo.trailerUrl)}" target="_blank" rel="noopener noreferrer">▶ Watch Trailer</a>
                </div>
              </article>`
              )
              .join('')}
          </div>`
        : '<div class="empty-state">No upcoming releases match the selected month and platform.</div>'
    }
  `;
}

export function bindUpcomingEvents(root, rerender) {
  root.querySelector('#up-platform-select')?.addEventListener('change', (e) => {
    upPlatform = e.target.value;
    rerender();
  });
  root.querySelector('#up-month-select')?.addEventListener('change', (e) => {
    upMonth = e.target.value;
    rerender();
  });
}
