import { askLlm } from '../services/llm.service.js';

export async function askAi(req, res) {
  const { text, usage } = await askLlm('Answer in one short sentence.', req.body.question);
  res.json({ answer: text, usage });
}