import { readFileSync } from 'node:fs';
import { getSchemaText } from './schema.service.js';
import { askLlmJson } from './llm.service.js';
import { sqlAnswerSchema } from '../validators/llm-output.validator.js';

const template = readFileSync(
  new URL('../prompts/generate-sql.system.txt', import.meta.url),
  'utf8',
);

export async function generateSql(question) {
  const schema = await getSchemaText();
  const systemPrompt = template.replace('{{SCHEMA}}', () => schema);
  return askLlmJson(systemPrompt, question, sqlAnswerSchema);
}