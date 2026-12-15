export function getUniqueGenres(games) {
  const set = new Set();
  for (const g of games) {
    for (const genre of g.genres || []) set.add(genre);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getUniqueYears(games) {
  const set = new Set();
  for (const g of games) {
    if (g.releaseYear) set.add(g.releaseYear);
  }
  return Array.from(set).sort((a, b) => b - a);
}

export function filterAndSortGames(games, criteria) {
  const {
    query = '',
    platform = 'all',
    genre = 'all',
    priceRange = 'all',
    year = 'all',
    subscription = 'all',
    exclusivity = 'all',
    sortBy = 'newest'
  } = criteria;

  const q = query.trim().toLowerCase();

  const filtered = games.filter((game) => {
    if (q) {
      const haystack = [
        game.title,
        game.shortDescription,
        game.developer,
        game.publisher,
        ...(game.genres || []),
        ...(game.supportedPlatforms || []),
        game.exclusivity?.label || ''
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (platform !== 'all') {
      if (platform === 'xbox' && !game.supportedPlatforms.some((p) => p.includes('Xbox'))) return false;
      if (platform === 'playstation' && !game.supportedPlatforms.some((p) => p.includes('PlayStation'))) return false;
      if (platform === 'nintendo' && !game.supportedPlatforms.some((p) => p.includes('Nintendo'))) return false;
      if (platform === 'pc' && !game.supportedPlatforms.includes('PC')) return false;
    }

    if (genre !== 'all' && !(game.genres || []).includes(genre)) {
      return false;
    }

    if (year !== 'all' && String(game.releaseYear) !== String(year)) {
      return false;
    }

    if (priceRange !== 'all') {
      const price = game.pricing?.currentPrice ?? 999;
      if (priceRange === 'free-sub' && price > 0) return false;
      if (priceRange === 'under-20' && price > 20) return false;
      if (priceRange === 'under-40' && price > 40) return false;
      if (priceRange === 'under-60' && price > 60) return false;
      if (priceRange === 'discounted' && !(game.pricing?.discountPercent > 0)) return false;
    }

    if (subscription !== 'all') {
      if (subscription === 'gamePass' && !game.subscriptions?.gamePass?.available) return false;
      if (subscription === 'psPlus' && !game.subscriptions?.psPlus?.available) return false;
      if (subscription === 'nso' && !game.subscriptions?.nso?.available) return false;
      if (subscription === 'any-sub') {
        const hasAny =
          game.subscriptions?.gamePass?.available ||
          game.subscriptions?.psPlus?.available ||
          game.subscriptions?.nso?.available;
        if (!hasAny) return false;
      }
    }

    if (exclusivity !== 'all' && game.exclusivity?.category !== exclusivity) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (sortBy === 'az') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy === 'price-asc') {
    sorted.sort((a, b) => (a.pricing?.currentPrice ?? 999) - (b.pricing?.currentPrice ?? 999));
  } else if (sortBy === 'rating-desc') {
    sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  } else {
    sorted.sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''));
  }

  return sorted;
}
