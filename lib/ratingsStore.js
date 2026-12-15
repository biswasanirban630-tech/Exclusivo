import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GAMES_URL = new URL('../public/data/games.json', import.meta.url);
const FALLBACK_GAMES_PATH = path.join(process.cwd(), 'public', 'data', 'games.json');

export const VERDICTS = [
  { id: 'enjoyed', label: 'Enjoyed', weight: 9.5 },
  { id: 'intense', label: 'Intense', weight: 8.8 },
  { id: 'timepass', label: 'Timepass', weight: 6.4 },
  { id: 'skip', label: 'Skip It', weight: 2.5 }
];

export const VERDICT_IDS = new Set(VERDICTS.map((v) => v.id));

let cachedGames = null;
const memoryStore = new Map();

function loadGames() {
  if (!cachedGames) {
    const raw = fs.existsSync(GAMES_URL)
      ? fs.readFileSync(GAMES_URL, 'utf8')
      : fs.readFileSync(FALLBACK_GAMES_PATH, 'utf8');
    cachedGames = JSON.parse(raw).games;
  }
  return cachedGames;
}

function seedGameRating(game, idx) {
  const score = game.rating ?? 82;
  const genres = (game.genres || []).join(' ').toLowerCase();
  const isIntenseGenre = /horror|soulslike|survival|fps|shooter|roguelike|hack/.test(genres);

  let enjoyed = Math.max(18, Math.round(score * 1.4));
  let intense = isIntenseGenre ? Math.round(score * 1.15) : Math.round(score * 0.45);
  let timepass = Math.max(10, Math.round((105 - score) * 1.35));
  let skip = Math.max(3, Math.round((100 - score) * 0.55));

  if (game.upcomingInfo?.isUpcoming) {
    enjoyed = 14 + (idx % 9);
    intense = 10 + (idx % 7);
    timepass = 4 + (idx % 4);
    skip = 2;
  }

  const sampleVerdict = isIntenseGenre ? 'intense' : score >= 82 ? 'enjoyed' : 'timepass';
  const sampleComments = {
    enjoyed: `Polished ${game.genres?.[0] || 'exclusive'} standout from ${game.developer} — easily worth playing.`,
    intense: `High-stakes pacing and sharp mechanics keep tension sky-high throughout.`,
    timepass: `Fun pick-up-and-play loop, especially great via subscription or on sale.`
  };

  return {
    counts: { enjoyed, intense, timepass, skip },
    reviews: [
      {
        id: `seed-${game.id}-1`,
        author: 'Community Sample',
        verdict: sampleVerdict,
        comment: sampleComments[sampleVerdict],
        createdAt: '2026-01-15T12:00:00.000Z',
        isSample: true
      }
    ]
  };
}

function ensureInitialized() {
  if (memoryStore.size > 0) return;
  const games = loadGames();
  games.forEach((game, idx) => {
    memoryStore.set(game.id, seedGameRating(game, idx));
  });
}

export function summarizeRatingEntry(entry) {
  const { counts, reviews } = entry;
  const totalVotes = counts.enjoyed + counts.intense + counts.timepass + counts.skip;

  let topVerdict = 'enjoyed';
  let topCount = -1;
  for (const v of VERDICTS) {
    if (counts[v.id] > topCount) {
      topCount = counts[v.id];
      topVerdict = v.id;
    }
  }

  const weightedSum = VERDICTS.reduce((sum, v) => sum + counts[v.id] * v.weight, 0);
  const communityScore = totalVotes > 0 ? Number((weightedSum / totalVotes).toFixed(1)) : 0;

  return {
    counts: { ...counts },
    totalVotes,
    topVerdict,
    communityScore,
    reviews: reviews.slice(0, 25)
  };
}

export function getAllRatings() {
  ensureInitialized();
  const out = {};
  for (const [gameId, entry] of memoryStore.entries()) {
    out[gameId] = summarizeRatingEntry(entry);
  }
  return out;
}

export function getGameRatings(gameId) {
  ensureInitialized();
  const entry = memoryStore.get(gameId);
  if (!entry) return null;
  return summarizeRatingEntry(entry);
}

export function submitRating({ gameId, verdict, previousVerdict, author, comment }) {
  ensureInitialized();
  if (!memoryStore.has(gameId)) {
    return { error: 'Unknown gameId', status: 404 };
  }
  if (!VERDICT_IDS.has(verdict)) {
    return { error: 'Invalid verdict. Use enjoyed, intense, timepass, or skip.', status: 400 };
  }

  const entry = memoryStore.get(gameId);
  if (previousVerdict && VERDICT_IDS.has(previousVerdict) && entry.counts[previousVerdict] > 0) {
    entry.counts[previousVerdict] -= 1;
  }
  entry.counts[verdict] += 1;

  const cleanComment = String(comment || '').trim().slice(0, 280);
  const cleanAuthor = String(author || 'Gamer').trim().slice(0, 32) || 'Gamer';

  if (cleanComment) {
    entry.reviews.unshift({
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: cleanAuthor,
      verdict,
      comment: cleanComment,
      createdAt: new Date().toISOString(),
      isSample: false
    });
    if (entry.reviews.length > 30) {
      entry.reviews = entry.reviews.slice(0, 30);
    }
  }

  return { status: 200, data: summarizeRatingEntry(entry) };
}

export function getGamesWithRatings() {
  ensureInitialized();
  const games = loadGames();
  return games.map((g) => ({
    ...g,
    communityRating: summarizeRatingEntry(memoryStore.get(g.id))
  }));
}
