import 'dotenv/config';
import { readFileSync } from 'node:fs';
import OpenAI from 'openai';

// Temporary hand-written schema; Task 7 will read it from the database
const schema = `orders(id, user_id, status)
order_items(order_id, product_id, quantity, unit_price)`;

const systemPrompt = readFileSync('src/prompts/generate-sql.system.txt', 'utf8')
  .replace('{{SCHEMA}}', schema);

const client = new OpenAI({
  apiKey: process.env.LLM_API_KEY,
  baseURL: process.env.LLM_BASE_URL,
  timeout: 20_000,
});

const response = await client.chat.completions.create({
  model: process.env.LLM_MODEL,
  messages: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: process.argv[2] ?? 'What is the total revenue?' },
  ],
});

console.log(response.choices[0].message.content);
console.log(response.usage);