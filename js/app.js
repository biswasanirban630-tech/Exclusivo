import { loadTrackerData, submitGameRating, getVerdictLabel } from './api.js';
import { createStore } from './state.js';
import { renderGameDetailModal } from './components/modal.js';
import { renderDashboardView, bindDashboardEvents } from './views/dashboardView.js';
import { renderPlatformView, bindPlatformEvents } from './views/platformView.js';
import { renderExclusivesView, bindExclusivesEvents } from './views/exclusivesView.js';
import { renderCommunityView, bindCommunityEvents } from './views/communityView.js';
import { renderPricingView, bindPricingEvents } from './views/pricingView.js';
import { renderNewsView, bindNewsEvents } from './views/newsView.js';
import { renderUpcomingView, bindUpcomingEvents } from './views/upcomingView.js';
import { renderSearchView, bindSearchEvents } from './views/searchView.js';
import { renderCompareView, bindCompareEvents } from './views/compareView.js';
import { renderLibraryView, bindLibraryEvents } from './views/libraryView.js';

const VALID_ROUTES = new Set([
  'dashboard',
  'exclusives',
  'community',
  'search',
  'platform-xbox',
  'platform-playstation',
  'platform-nintendo',
  'pricing',
  'upcoming',
  'news',
  'compare',
  'library'
]);

const store = createStore();
const appView = document.getElementById('app-view');
const modalOverlay = document.getElementById('app-modal');
const modalBody = document.getElementById('modal-body');
const toastEl = document.getElementById('toast');
const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const menuToggle = document.getElementById('menu-toggle');
const globalSearchInput = document.getElementById('global-search-input');

let activeModalGameId = null;
let toastTimer = null;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function closeMobileSidebar() {
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}

function navigateTo(route) {
  const target = VALID_ROUTES.has(route) ? route : 'dashboard';
  if (window.location.hash !== `#${target}`) {
    window.history.pushState(null, '', `#${target}`);
  }
  store.setRoute(target);
  closeMobileSidebar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openGameModal(gameId) {
  const state = store.getState();
  const game = state.data.games.find((g) => g.id === gameId);
  if (!game) return;
  activeModalGameId = gameId;
  store.recordRecentlyViewed(gameId);
  modalBody.innerHTML = renderGameDetailModal(game, store.getState());
  modalOverlay.classList.add('open');
  modalOverlay.setAttribute('aria-hidden', 'false');
}

function closeGameModal() {
  activeModalGameId = null;
  modalOverlay.classList.remove('open');
  modalOverlay.setAttribute('aria-hidden', 'true');
}

function refreshModalIfOpen() {
  if (!activeModalGameId || !modalOverlay.classList.contains('open')) return;
  const state = store.getState();
  const game = state.data.games.find((g) => g.id === activeModalGameId);
  if (game) {
    modalBody.innerHTML = renderGameDetailModal(game, state);
  }
}

function updateChrome(state) {
  document.documentElement.setAttribute('data-theme', state.theme);

  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.textContent = state.theme === 'dark' ? '☀ Light' : '☾ Dark';
  }

  document.getElementById('watchlist-count').textContent = String(state.watchlist.length);
  document.getElementById('compare-count').textContent = String(state.compareList.length);

  const { games, news } = state.data;
  if (games.length) {
    document.getElementById('badge-total-games').textContent = String(games.length);
    document.getElementById('badge-xbox-games').textContent = String(
      games.filter((g) => g.supportedPlatforms.some((p) => p.includes('Xbox'))).length
    );
    document.getElementById('badge-ps-games').textContent = String(
      games.filter((g) => g.supportedPlatforms.some((p) => p.includes('PlayStation'))).length
    );
    document.getElementById('badge-nintendo-games').textContent = String(
      games.filter((g) => g.supportedPlatforms.some((p) => p.includes('Nintendo'))).length
    );
    document.getElementById('badge-upcoming-games').textContent = String(
      games.filter((g) => g.upcomingInfo?.isUpcoming).length
    );
    document.getElementById('badge-news-count').textContent = String(news.length);
  }

  document.querySelectorAll('#sidebar-nav .nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.route === state.route);
  });
}

function renderActiveView() {
  const state = store.getState();
  updateChrome(state);

  if (!state.data.games.length) return;

  let html = '';
  const route = state.route;

  if (route === 'dashboard') {
    html = renderDashboardView(state);
    appView.innerHTML = html;
    bindDashboardEvents(appView, renderActiveView);
  } else if (route === 'platform-xbox') {
    html = renderPlatformView(state, 'xbox');
    appView.innerHTML = html;
    bindPlatformEvents(appView, renderActiveView);
  } else if (route === 'platform-playstation') {
    html = renderPlatformView(state, 'playstation');
    appView.innerHTML = html;
    bindPlatformEvents(appView, renderActiveView);
  } else if (route === 'platform-nintendo') {
    html = renderPlatformView(state, 'nintendo');
    appView.innerHTML = html;
    bindPlatformEvents(appView, renderActiveView);
  } else if (route === 'exclusives') {
    html = renderExclusivesView(state);
    appView.innerHTML = html;
    bindExclusivesEvents(appView, renderActiveView);
  } else if (route === 'community') {
    html = renderCommunityView(state);
    appView.innerHTML = html;
    bindCommunityEvents(appView, renderActiveView);
  } else if (route === 'pricing') {
    html = renderPricingView(state);
    appView.innerHTML = html;
    bindPricingEvents(appView, renderActiveView);
  } else if (route === 'news') {
    html = renderNewsView(state);
    appView.innerHTML = html;
    bindNewsEvents(appView, renderActiveView);
  } else if (route === 'upcoming') {
    html = renderUpcomingView(state);
    appView.innerHTML = html;
    bindUpcomingEvents(appView, renderActiveView);
  } else if (route === 'search') {
    html = renderSearchView(state);
    appView.innerHTML = html;
    bindSearchEvents(appView, store, renderActiveView);
  } else if (route === 'compare') {
    html = renderCompareView(state);
    appView.innerHTML = html;
    bindCompareEvents(appView, store, renderActiveView);
  } else if (route === 'library') {
    html = renderLibraryView(state);
    appView.innerHTML = html;
    bindLibraryEvents(appView, store, renderActiveView);
  }

  refreshModalIfOpen();
}

function handleAction(action, gameId) {
  if (action === 'watchlist') {
    const added = store.toggleWatchlist(gameId);
    showToast(added ? 'Added to Watchlist' : 'Removed from Watchlist');
  } else if (action === 'favorite') {
    const added = store.toggleFavorite(gameId);
    showToast(added ? 'Added to Favorites' : 'Removed from Favorites');
  } else if (action === 'compare') {
    const res = store.toggleCompare(gameId);
    if (res === 'limit') {
      showToast('Compare supports up to 3 games at once. Remove one first.');
    } else {
      showToast(res === 'added' ? 'Added to Compare Hub' : 'Removed from Compare Hub');
    }
  }
}

async function handleVerdictVote(gameId, verdict, author = '', comment = '') {
  const state = store.getState();
  const prev = state.userRatings?.[gameId]?.verdict || null;
  try {
    const updated = await submitGameRating({
      gameId,
      verdict,
      previousVerdict: prev,
      author,
      comment
    });
    store.setUserRating(gameId, { verdict, author, comment }, updated);
    showToast(`Rated "${getVerdictLabel(verdict)}"!`);
  } catch (err) {
    showToast(err.message || 'Could not save rating');
  }
}

function bindGlobalListeners() {
  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(el.dataset.route);
    });
  });

  document.getElementById('nav-watchlist-btn')?.addEventListener('click', () => navigateTo('library'));
  document.getElementById('nav-compare-btn')?.addEventListener('click', () => navigateTo('compare'));
  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    store.toggleTheme();
  });

  menuToggle?.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('open');
    sidebarBackdrop.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  sidebarBackdrop?.addEventListener('click', closeMobileSidebar);

  globalSearchInput?.addEventListener('input', (e) => {
    store.setSearchQuery(e.target.value);
    if (store.getState().route !== 'search') {
      navigateTo('search');
    }
  });

  appView.addEventListener('click', (e) => {
    const quickVoteBtn = e.target.closest('[data-quick-verdict]');
    if (quickVoteBtn) {
      e.stopPropagation();
      handleVerdictVote(quickVoteBtn.dataset.gameId, quickVoteBtn.dataset.quickVerdict);
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      e.stopPropagation();
      handleAction(actionBtn.dataset.action, actionBtn.dataset.gameId);
      return;
    }

    const jumpBtn = e.target.closest('[data-nav-jump]');
    if (jumpBtn) {
      navigateTo(jumpBtn.dataset.navJump);
      return;
    }

    const openTrigger = e.target.closest('[data-open-game], .game-card');
    if (openTrigger) {
      const gid = openTrigger.dataset.openGame || openTrigger.dataset.gameId;
      if (gid) openGameModal(gid);
    }
  });

  appView.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.classList.contains('game-card')) {
      const gid = e.target.dataset.gameId;
      if (gid) openGameModal(gid);
    }
  });

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeGameModal();
      return;
    }
    const verdictBtn = e.target.closest('[data-rate-verdict]');
    if (verdictBtn) {
      const gid = verdictBtn.dataset.gameId;
      const existing = store.getState().userRatings?.[gid];
      handleVerdictVote(gid, verdictBtn.dataset.rateVerdict, existing?.author || '', '');
      return;
    }
    const modalBtn = e.target.closest('[data-modal-action]');
    if (modalBtn) {
      handleAction(modalBtn.dataset.modalAction, modalBtn.dataset.gameId);
    }
  });

  modalOverlay.addEventListener('submit', (e) => {
    if (e.target.id === 'community-review-form') {
      e.preventDefault();
      const gid = e.target.dataset.gameId;
      const fd = new FormData(e.target);
      const author = String(fd.get('author') || '').trim();
      const comment = String(fd.get('comment') || '').trim();
      if (!comment) {
        showToast('Write a short take before posting your review.');
        return;
      }
      const currentVerdict = store.getState().userRatings?.[gid]?.verdict || 'enjoyed';
      handleVerdictVote(gid, currentVerdict, author, comment);
      return;
    }
    if (e.target.id === 'price-target-form') {
      e.preventDefault();
      const gid = e.target.dataset.gameId;
      const val = Number(new FormData(e.target).get('targetPrice'));
      if (!val || val <= 0) {
        store.setPriceTarget(gid, null);
        showToast('Price alert cleared.');
      } else {
        store.setPriceTarget(gid, val);
        showToast(`Price alert set at $${val.toFixed(2)}`);
      }
    }
  });

  document.getElementById('modal-close-btn')?.addEventListener('click', closeGameModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
      closeGameModal();
    }
  });

  window.addEventListener('hashchange', () => {
    const hashRoute = window.location.hash.replace('#', '');
    if (VALID_ROUTES.has(hashRoute) && hashRoute !== store.getState().route) {
      store.setRoute(hashRoute);
    }
  });
}

async function init() {
  bindGlobalListeners();
  store.subscribe(renderActiveView);

  const initialHash = window.location.hash.replace('#', '');
  if (VALID_ROUTES.has(initialHash)) {
    store.setRoute(initialHash);
  }

  try {
    const data = await loadTrackerData();
    store.setData(data);
  } catch (err) {
    appView.innerHTML = `
      <div class="empty-state">
        <h2>Unable to load tracker datasets</h2>
        <p>Please serve this project over HTTP (for example: <code>node server.mjs</code> or <code>python -m http.server</code>).</p>
        <p style="font-size:0.82rem;color:var(--text-muted);">${String(err.message || err)}</p>
      </div>
    `;
  }
}

init();
