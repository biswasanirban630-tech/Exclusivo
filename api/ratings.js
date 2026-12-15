import { getAllRatings, getGameRatings, submitRating } from '../lib/ratingsStore.js';

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const gameId = req.query?.gameId || new URL(req.url, 'http://localhost').searchParams.get('gameId');
    if (gameId) {
      const rating = getGameRatings(gameId);
      if (!rating) {
        res.status(404).json({ error: 'Game not found' });
        return;
      }
      res.status(200).json({ gameId, rating });
      return;
    }
    res.status(200).json({ ratings: getAllRatings() });
    return;
  }

  if (req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const result = submitRating(body);
      if (result.error) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.status(200).json({ gameId: body.gameId, rating: result.data });
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body' });
    }
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
