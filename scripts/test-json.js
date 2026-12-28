import { readFileSync } from 'node:fs';
import { askLlmJson } from '../src/services/llm.service.js';
import { sqlAnswerSchema } from '../src/validators/llm-output.validator.js';

const prompt = readFileSync('src/prompts/generate-sql.system.txt', 'utf8').replace(
  '{{SCHEMA}}',
  'orders(id, user_id, status)\norder_items(order_id, product_id, quantity, unit_price)',
);

const { data } = await askLlmJson(prompt, process.argv[2], sqlAnswerSchema);
console.log(data);