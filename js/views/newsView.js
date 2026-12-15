import { escapeHtml } from '../api.js';

let newsPlatform = 'all';
let newsCategory = 'all';
let newsVerification = 'all';

export function renderNewsView(state) {
  const { news, games } = state.data;
  const categories = Array.from(new Set(news.map((n) => n.category))).sort();

  const filtered = [...news]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .filter((item) => {
      if (newsPlatform !== 'all' && item.platform !== newsPlatform) return false;
      if (newsCategory !== 'all' && item.category !== newsCategory) return false;
      if (newsVerification !== 'all' && item.verificationStatus !== newsVerification) return false;
      return true;
    });

  return `
    <div class="page-hero">
      <h1>Gaming News &amp; Porting Updates</h1>
      <p>
        Track official announcements, PC &amp; console ports, exclusive-to-multiplatform shifts, release date changes, and
        clearly labeled rumors &amp; speculation.
      </p>
    </div>

    <div class="filter-bar">
      <div class="filter-field">
        <label for="news-platform-select">Platform</label>
        <select id="news-platform-select">
          <option value="all" ${newsPlatform === 'all' ? 'selected' : ''}>All Platforms</option>
          <option value="xbox" ${newsPlatform === 'xbox' ? 'selected' : ''}>Xbox</option>
          <option value="playstation" ${newsPlatform === 'playstation' ? 'selected' : ''}>PlayStation</option>
          <option value="nintendo" ${newsPlatform === 'nintendo' ? 'selected' : ''}>Nintendo</option>
          <option value="multiplatform" ${newsPlatform === 'multiplatform' ? 'selected' : ''}>Multiplatform</option>
        </select>
      </div>
      <div class="filter-field">
        <label for="news-category-select">Topic</label>
        <select id="news-category-select">
          <option value="all" ${newsCategory === 'all' ? 'selected' : ''}>All Topics</option>
          ${categories
            .map((c) => `<option value="${escapeHtml(c)}" ${newsCategory === c ? 'selected' : ''}>${escapeHtml(c)}</option>`)
            .join('')}
        </select>
      </div>
      <div class="filter-field">
        <label for="news-verify-select">Verification</label>
        <select id="news-verify-select">
          <option value="all" ${newsVerification === 'all' ? 'selected' : ''}>Confirmed &amp; Rumors</option>
          <option value="Confirmed" ${newsVerification === 'Confirmed' ? 'selected' : ''}>Confirmed Only</option>
          <option value="Rumor / Speculation" ${newsVerification === 'Rumor / Speculation' ? 'selected' : ''}>Rumor / Speculation Only</option>
        </select>
      </div>
    </div>

    ${
      filtered.length
        ? `<div class="cards-2col">
            ${filtered
              .map((item) => {
                const related = (item.relatedGameIds || [])
                  .map((id) => games.find((g) => g.id === id))
                  .filter(Boolean);

                return `
                  <article class="news-card">
                    <div class="news-meta-row">
                      <span class="badge ${item.verificationStatus === 'Confirmed' ? 'badge-confirmed' : 'badge-rumor'}">
                        ${escapeHtml(item.verificationStatus)}
                      </span>
                      ${item.platform !== 'multiplatform' ? `<span class="badge badge-${escapeHtml(item.platform)}">${escapeHtml(item.platform.toUpperCase())}</span>` : '<span class="badge badge-multiplatform">MULTIPLATFORM</span>'}
                      <span class="badge">${escapeHtml(item.category)}</span>
                      <span>${escapeHtml(item.publishedAt)}</span>
                    </div>
                    <h3 style="margin:0;font-family:var(--font-display);font-size:1.12rem;">${escapeHtml(item.title)}</h3>
                    <p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">${escapeHtml(item.summary)}</p>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-top:auto;padding-top:8px;border-top:1px solid var(--border-subtle);">
                      <div style="display:flex;flex-wrap:wrap;gap:6px;">
                        ${related
                          .map(
                            (g) =>
                              `<button class="btn btn-sm" type="button" data-open-game="${escapeHtml(g.id)}">${escapeHtml(g.title)}</button>`
                          )
                          .join('')}
                      </div>
                      <a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.82rem;font-weight:700;color:var(--accent-primary);">
                        ${escapeHtml(item.sourceName)} ↗
                      </a>
                    </div>
                  </article>`;
              })
              .join('')}
          </div>`
        : '<div class="empty-state">No news items match the selected filters.</div>'
    }
  `;
}

export function bindNewsEvents(root, rerender) {
  root.querySelector('#news-platform-select')?.addEventListener('change', (e) => {
    newsPlatform = e.target.value;
    rerender();
  });
  root.querySelector('#news-category-select')?.addEventListener('change', (e) => {
    newsCategory = e.target.value;
    rerender();
  });
  root.querySelector('#news-verify-select')?.addEventListener('change', (e) => {
    newsVerification = e.target.value;
    rerender();
  });
}
