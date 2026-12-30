import { readFileSync } from 'node:fs';
import { ZodError } from 'zod';
import { getSchemaText } from './schema.service.js';
import { askLlmJson } from './llm.service.js';
import { sqlAnswerSchema } from '../validators/llm-output.validator.js';

const template = readFileSync(
  new URL('../prompts/generate-sql.system.txt', import.meta.url),
  'utf8',
);

export class LlmOutputError extends Error {}

const cleanSql = (sql) =>
  sql.trim().replace(/^```(?:sql)?/i, '').replace(/```$/, '').trim();

export async function generateSql(question) {
  const schema = await getSchemaText();
  const basePrompt = template.replace('{{SCHEMA}}', () => schema);
  let systemPrompt = basePrompt;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const { data, usage } = await askLlmJson(systemPrompt, question, sqlAnswerSchema);
      const sql = cleanSql(data.sql);
      if (sql && !/^(select|with)\b/i.test(sql)) {
        throw new LlmOutputError('Reply was not a SELECT query');
      }
      return { data: { ...data, sql }, usage };
    } catch (error) {
      const badOutput = [SyntaxError, ZodError, LlmOutputError]
        .some((type) => error instanceof type);
      if (!badOutput) throw error;
      console.warn(`Bad LLM output, attempt ${attempt}: ${error.message}`);
      systemPrompt = `${basePrompt}\n\nYour previous reply was invalid. Return JSON with "sql" and "explanation". "sql" must be a SELECT query or "".`;
    }
  }

  throw new LlmOutputError('The AI could not produce a valid query. Please rephrase.');
}