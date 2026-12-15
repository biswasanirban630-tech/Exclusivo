export default function handler(req, res) {
  res.status(200).json({
    ok: true,
    service: 'Gaming Exclusive Tracker API',
    storage: 'in-memory (no external database)',
    verdicts: ['enjoyed', 'intense', 'timepass', 'skip']
  });
}
