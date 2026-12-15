export function createQuery(req, res) {
  const { question } = req.body;

  res.status(200).json({
    status: 'success',
    data: {
      question,
      sql: null,
      rowCount: 0,
      results: [],
    },
    message: 'Placeholder response: AI and database are not connected yet.',
  });
}