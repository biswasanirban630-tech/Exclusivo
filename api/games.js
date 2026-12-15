import { getGamesWithRatings } from '../lib/ratingsStore.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  res.status(200).json({ games: getGamesWithRatings() });
}
