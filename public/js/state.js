const STORAGE_KEY = 'gxt_user_state_v2';

const DEFAULT_PERSISTED = {
  theme: 'dark',
  watchlist: ['astro-bot', 'zelda-totk', 'avowed', 'indiana-jones-great-circle'],
  favorites: ['astro-bot', 'zelda-totk'],
  compareList: ['astro-bot', 'zelda-totk', 'avowed'],
  recentlyViewed: [],
  priceTargets: {
    'ff7-rebirth': 39.99,
    'ghost-of-yotei': 59.99
  },
  userRatings: {}
};

function readPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PERSISTED };
    const parsed = JSON.parse(raw);
    return {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      watchlist: Array.isArray(parsed.watchlist) ? parsed.watchlist : [...DEFAULT_PERSISTED.watchlist],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [...DEFAULT_PERSISTED.favorites],
      compareList: Array.isArray(parsed.compareList) ? parsed.compareList.slice(0, 3) : [...DEFAULT_PERSISTED.compareList],
      recentlyViewed: Array.isArray(parsed.recentlyViewed) ? parsed.recentlyViewed.slice(0, 12) : [],
      priceTargets: parsed.priceTargets && typeof parsed.priceTargets === 'object' ? parsed.priceTargets : { ...DEFAULT_PERSISTED.priceTargets },
      userRatings: parsed.userRatings && typeof parsed.userRatings === 'object' ? parsed.userRatings : {}
    };
  } catch {
    return { ...DEFAULT_PERSISTED };
  }
}

function writePersisted(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createStore() {
  let persisted = readPersisted();
  const listeners = new Set();

  const runtime = {
    route: 'dashboard',
    searchQuery: '',
    data: {
      meta: null,
      platforms: [],
      games: [],
      news: [],
      ratings: {}
    }
  };

  function notify() {
    for (const cb of listeners) cb(getState());
  }

  function getState() {
    return {
      ...persisted,
      ...runtime
    };
  }

  function updatePersisted(mutator) {
    const next = mutator({ ...persisted });
    persisted = next;
    writePersisted(persisted);
    notify();
  }

  return {
    subscribe(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getState,
    setData(data) {
      runtime.data = data;
      notify();
    },
    setRoute(route) {
      runtime.route = route;
      notify();
    },
    setSearchQuery(q) {
      runtime.searchQuery = q;
      notify();
    },
    toggleTheme() {
      updatePersisted((s) => ({
        ...s,
        theme: s.theme === 'dark' ? 'light' : 'dark'
      }));
    },
    toggleWatchlist(gameId) {
      let added = false;
      updatePersisted((s) => {
        const exists = s.watchlist.includes(gameId);
        added = !exists;
        return {
          ...s,
          watchlist: exists ? s.watchlist.filter((id) => id !== gameId) : [...s.watchlist, gameId]
        };
      });
      return added;
    },
    toggleFavorite(gameId) {
      let added = false;
      updatePersisted((s) => {
        const exists = s.favorites.includes(gameId);
        added = !exists;
        return {
          ...s,
          favorites: exists ? s.favorites.filter((id) => id !== gameId) : [...s.favorites, gameId]
        };
      });
      return added;
    },
    toggleCompare(gameId) {
      let status = 'added';
      updatePersisted((s) => {
        const exists = s.compareList.includes(gameId);
        if (exists) {
          status = 'removed';
          return { ...s, compareList: s.compareList.filter((id) => id !== gameId) };
        }
        if (s.compareList.length >= 3) {
          status = 'limit';
          return s;
        }
        return { ...s, compareList: [...s.compareList, gameId] };
      });
      return status;
    },
    recordRecentlyViewed(gameId) {
      updatePersisted((s) => ({
        ...s,
        recentlyViewed: [gameId, ...s.recentlyViewed.filter((id) => id !== gameId)].slice(0, 10)
      }));
    },
    setPriceTarget(gameId, price) {
      updatePersisted((s) => {
        const nextTargets = { ...s.priceTargets };
        if (price === null || Number.isNaN(price) || price <= 0) {
          delete nextTargets[gameId];
        } else {
          nextTargets[gameId] = Number(price.toFixed(2));
        }
        return { ...s, priceTargets: nextTargets };
      });
    },
    setUserRating(gameId, { verdict, author, comment }, serverRatingSummary) {
      if (serverRatingSummary) {
        runtime.data = {
          ...runtime.data,
          ratings: {
            ...runtime.data.ratings,
            [gameId]: serverRatingSummary
          }
        };
      }
      updatePersisted((s) => ({
        ...s,
        userRatings: {
          ...s.userRatings,
          [gameId]: {
            verdict,
            author: author || 'Player',
            comment: comment || '',
            updatedAt: new Date().toISOString()
          }
        }
      }));
    }
  };
}
