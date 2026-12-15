export const VERDICT_META = {
  enjoyed: { id: 'enjoyed', label: 'Enjoyed', icon: '★', hint: 'Worth playing & satisfying' },
  intense: { id: 'intense', label: 'Intense', icon: '⚡', hint: 'Gripping, demanding, or thrilling' },
  timepass: { id: 'timepass', label: 'Timepass', icon: '◷', hint: 'Fun casual or sale pick' },
  skip: { id: 'skip', label: 'Skip It', icon: '✕', hint: 'Not worth your time' }
};

export const VERDICT_LIST = [
  VERDICT_META.enjoyed,
  VERDICT_META.intense,
  VERDICT_META.timepass,
  VERDICT_META.skip
];

export async function loadTrackerData() {
  const [platformsRes, gamesRes, newsRes, ratingsRes] = await Promise.all([
    fetch('./data/platforms.json'),
    fetch('./data/games.json'),
    fetch('./data/news.json'),
    fetch('./api/ratings').catch(() => null)
  ]);

  if (!platformsRes.ok || !gamesRes.ok || !newsRes.ok) {
    throw new Error('Failed to load curated JSON datasets.');
  }

  const platformsPayload = await platformsRes.json();
  const gamesPayload = await gamesRes.json();
  const newsPayload = await newsRes.json();
  const ratingsPayload = ratingsRes && ratingsRes.ok ? await ratingsRes.json() : { ratings: {} };

  return {
    meta: platformsPayload.datasetMeta,
    platforms: platformsPayload.platforms,
    games: gamesPayload.games,
    news: newsPayload.news,
    ratings: ratingsPayload.ratings || {}
  };
}

export async function submitGameRating(payload) {
  const res = await fetch('./api/ratings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to save rating');
  }
  return data.rating;
}

export function getVerdictLabel(verdictId) {
  return VERDICT_META[verdictId]?.label || 'Enjoyed';
}

export function getVerdictDistribution(ratingSummary) {
  const counts = ratingSummary?.counts || { enjoyed: 0, intense: 0, timepass: 0, skip: 0 };
  const total = Math.max(1, ratingSummary?.totalVotes || 0);
  return {
    enjoyedPct: Math.round((counts.enjoyed / total) * 100),
    intensePct: Math.round((counts.intense / total) * 100),
    timepassPct: Math.round((counts.timepass / total) * 100),
    skipPct: Math.round((counts.skip / total) * 100)
  };
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatPrice(price) {
  if (price === 0) return 'Included / Free';
  if (typeof price !== 'number' || Number.isNaN(price)) return 'TBA';
  return `$${price.toFixed(2)}`;
}

export function getPlatformLabel(primaryPlatform) {
  if (primaryPlatform === 'xbox') return 'Xbox Series X/S';
  if (primaryPlatform === 'playstation') return 'PlayStation 5';
  if (primaryPlatform === 'nintendo') return 'Nintendo Switch';
  return 'Multiplatform';
}

export function getExclusivityBadgeClass(category) {
  if (category === 'timed-exclusive') return 'badge-timed';
  if (category === 'console-exclusive') return 'badge-ecosystem';
  if (category === 'previously-exclusive') return 'badge-multiplatform';
  return 'badge-permanent';
}

export function getSubscriptionSummary(game) {
  const services = [];
  if (game.subscriptions?.gamePass?.available) {
    services.push({ key: 'gp', label: 'Game Pass', tiers: game.subscriptions.gamePass.tiers });
  }
  if (game.subscriptions?.psPlus?.available) {
    services.push({ key: 'psp', label: 'PS Plus', tiers: game.subscriptions.psPlus.tiers });
  }
  if (game.subscriptions?.nso?.available) {
    services.push({ key: 'nso', label: 'NSO', tiers: game.subscriptions.nso.tiers });
  }
  return services;
}
