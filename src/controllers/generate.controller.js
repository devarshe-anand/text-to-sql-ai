import { generateSql } from '../services/sql-generator.service.js';

export async function generate(req, res) {
  const { question } = req.body;
  const { data, usage } = await generateSql(question);
  console.log('LLM usage:', usage);

  if (!data.sql.trim()) {
    return res.status(422).json({ question, error: data.explanation });
  }

  res.json({ question, sql: data.sql, explanation: data.explanation });
}