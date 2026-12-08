export function createQuery(req, res) {
  const { question } = req.body;
  res.status(200).json({ status: 'ok', question });
}