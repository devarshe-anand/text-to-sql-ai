import { generateSql, LlmOutputError } from '../services/sql-generator.service.js';

export async function generate(req, res) {
  const { question } = req.body;
  let result;
  try {
    result = await generateSql(question);
  } catch (error) {
    if (!(error instanceof LlmOutputError)) throw error;
    return res.status(502).json({ question, error: error.message });
  }

  const { data, usage } = result;
  console.log('LLM usage:', usage);
  if (!data.sql) {
    return res.status(422).json({ question, error: data.explanation });
  }
  res.json({ question, sql: data.sql, explanation: data.explanation });
}


















































