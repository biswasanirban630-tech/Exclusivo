import { escapeHtml } from '../api.js';
import { renderGameCard } from '../components/gameCard.js';
import { filterAndSortGames, getUniqueGenres, getUniqueYears } from '../filters.js';

const criteria = {
  platform: 'all',
  genre: 'all',
  priceRange: 'all',
  year: 'all',
  subscription: 'all',
  exclusivity: 'all',
  sortBy: 'newest'
};

export function renderSearchView(state) {
  const { games } = state.data;
  const genres = getUniqueGenres(games);
  const years = getUniqueYears(games);

  const results = filterAndSortGames(games, {
    ...criteria,
    query: state.searchQuery
  });

  return `
    <div class="page-hero">
      <h1>Search &amp; Multi-Filter Explorer</h1>
      <p>
        Filter across all ${games.length} tracked games by title, platform, genre, price range, release year, subscription service, and exclusivity status.
      </p>
    </div>

    <div class="filter-bar">
      <div class="filter-field">
        <label for="sf-query">Title / Keyword</label>
        <input id="sf-query" type="search" value="${escapeHtml(state.searchQuery)}" placeholder="Search title, studio..." />
      </div>
      <div class="filter-field">
        <label for="sf-platform">Platform</label>
        <select id="sf-platform">
          <option value="all" ${criteria.platform === 'all' ? 'selected' : ''}>All Platforms</option>
          <option value="xbox" ${criteria.platform === 'xbox' ? 'selected' : ''}>Xbox Series X/S</option>
          <option value="playstation" ${criteria.platform === 'playstation' ? 'selected' : ''}>PlayStation 5</option>
          <option value="nintendo" ${criteria.platform === 'nintendo' ? 'selected' : ''}>Nintendo Switch</option>
          <option value="pc" ${criteria.platform === 'pc' ? 'selected' : ''}>PC Available</option>
        </select>
      </div>
      <div class="filter-field">
        <label for="sf-genre">Genre</label>
        <select id="sf-genre">
          <option value="all" ${criteria.genre === 'all' ? 'selected' : ''}>All Genres</option>
          ${genres.map((g) => `<option value="${escapeHtml(g)}" ${criteria.genre === g ? 'selected' : ''}>${escapeHtml(g)}</option>`).join('')}
        </select>
      </div>
      <div class="filter-field">
        <label for="sf-price">Price Range</label>
        <select id="sf-price">
          <option value="all" ${criteria.priceRange === 'all' ? 'selected' : ''}>Any Price</option>
          <option value="free-sub" ${criteria.priceRange === 'free-sub' ? 'selected' : ''}>Free / Included ($0)</option>
          <option value="under-20" ${criteria.priceRange === 'under-20' ? 'selected' : ''}>$20 or less</option>
          <option value="under-40" ${criteria.priceRange === 'under-40' ? 'selected' : ''}>$40 or less</option>
          <option value="under-60" ${criteria.priceRange === 'under-60' ? 'selected' : ''}>$60 or less</option>
          <option value="discounted" ${criteria.priceRange === 'discounted' ? 'selected' : ''}>On Discount Only</option>
        </select>
      </div>
      <div class="filter-field">
        <label for="sf-year">Release Year</label>
        <select id="sf-year">
          <option value="all" ${criteria.year === 'all' ? 'selected' : ''}>All Years</option>
          ${years.map((y) => `<option value="${y}" ${String(criteria.year) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}
        </select>
      </div>
      <div class="filter-field">
        <label for="sf-sub">Subscription</label>
        <select id="sf-sub">
          <option value="all" ${criteria.subscription === 'all' ? 'selected' : ''}>Any</option>
          <option value="any-sub" ${criteria.subscription === 'any-sub' ? 'selected' : ''}>Any Subscription</option>
          <option value="gamePass" ${criteria.subscription === 'gamePass' ? 'selected' : ''}>Xbox Game Pass</option>
          <option value="psPlus" ${criteria.subscription === 'psPlus' ? 'selected' : ''}>PlayStation Plus</option>
          <option value="nso" ${criteria.subscription === 'nso' ? 'selected' : ''}>Nintendo Switch Online</option>
        </select>
      </div>
      <div class="filter-field">
        <label for="sf-excl">Exclusivity</label>
        <select id="sf-excl">
          <option value="all" ${criteria.exclusivity === 'all' ? 'selected' : ''}>All Statuses</option>
          <option value="xbox-exclusive" ${criteria.exclusivity === 'xbox-exclusive' ? 'selected' : ''}>Xbox Exclusive</option>
          <option value="playstation-exclusive" ${criteria.exclusivity === 'playstation-exclusive' ? 'selected' : ''}>PlayStation Exclusive</option>
          <option value="nintendo-exclusive" ${criteria.exclusivity === 'nintendo-exclusive' ? 'selected' : ''}>Nintendo Switch Exclusive</option>
          <option value="console-exclusive" ${criteria.exclusivity === 'console-exclusive' ? 'selected' : ''}>Console Exclusive (+ PC)</option>
          <option value="timed-exclusive" ${criteria.exclusivity === 'timed-exclusive' ? 'selected' : ''}>Timed Exclusive</option>
          <option value="previously-exclusive" ${criteria.exclusivity === 'previously-exclusive' ? 'selected' : ''}>Previously Exclusive</option>
        </select>
      </div>
      <div class="filter-field">
        <label for="sf-sort">Sort Order</label>
        <select id="sf-sort">
          <option value="newest" ${criteria.sortBy === 'newest' ? 'selected' : ''}>Newest Releases</option>
          <option value="az" ${criteria.sortBy === 'az' ? 'selected' : ''}>Alphabetical (A–Z)</option>
          <option value="price-asc" ${criteria.sortBy === 'price-asc' ? 'selected' : ''}>Lowest Price</option>
          <option value="rating-desc" ${criteria.sortBy === 'rating-desc' ? 'selected' : ''}>Highest Rated</option>
        </select>
      </div>
    </div>

    <div class="section-header">
      <div style="font-size:0.9rem;color:var(--text-secondary);">
        Showing <strong>${results.length}</strong> of ${games.length} titles
      </div>
      <button class="btn btn-sm" type="button" id="sf-reset-btn">Reset All Filters</button>
    </div>

    ${
      results.length
        ? `<div class="games-grid">${results.map((g) => renderGameCard(g, state)).join('')}</div>`
        : '<div class="empty-state">No games match your current search and filter combination. Try resetting filters.</div>'
    }
  `;
}

export function bindSearchEvents(root, store, rerender) {
  const qInput = root.querySelector('#sf-query');
  if (qInput) {
    qInput.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      store.setSearchQuery(e.target.value);
      const nextInput = document.querySelector('#sf-query');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
    });
  }

  const bindSelect = (id, key) => {
    root.querySelector(id)?.addEventListener('change', (e) => {
      criteria[key] = e.target.value;
      rerender();
    });
  };

  bindSelect('#sf-platform', 'platform');
  bindSelect('#sf-genre', 'genre');
  bindSelect('#sf-price', 'priceRange');
  bindSelect('#sf-year', 'year');
  bindSelect('#sf-sub', 'subscription');
  bindSelect('#sf-excl', 'exclusivity');
  bindSelect('#sf-sort', 'sortBy');

  root.querySelector('#sf-reset-btn')?.addEventListener('click', () => {
    criteria.platform = 'all';
    criteria.genre = 'all';
    criteria.priceRange = 'all';
    criteria.year = 'all';
    criteria.subscription = 'all';
    criteria.exclusivity = 'all';
    criteria.sortBy = 'newest';
    store.setSearchQuery('');
    rerender();
  });
}
