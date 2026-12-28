import 'dotenv/config';
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.LLM_API_KEY,
  baseURL: process.env.LLM_BASE_URL,
  timeout: 20_000,
});

try {
  const response = await client.chat.completions.create({
    model: process.env.LLM_MODEL,
    messages: [
      { role: 'system', content: 'You are a teacher. Answer in one sentence.' },
      { role: 'user', content: 'What is a primary key?' },
    ],
  });
  console.log(response.choices[0].message.content);
  console.log(response.usage);
} catch (error) {
  console.error(error.status, error.message);
}