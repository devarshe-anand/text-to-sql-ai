import OpenAI from 'openai';
import { config } from '../config/env.js';
import { zodResponseFormat } from 'openai/helpers/zod';

const client = new OpenAI({
  apiKey: config.llmApiKey,
  baseURL: config.llmBaseUrl,
  timeout: 20_000,
  maxRetries: 1,
});

export async function askLlm(systemPrompt, userMessage) {
  const response = await client.chat.completions.create({
    model: config.llmModel,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
  });

  return {
    text: response.choices[0]?.message?.content?.trim() ?? '',
    usage: response.usage,
  };
}

export async function askLlmJson(systemPrompt, userMessage, schema) {
  const response = await client.chat.completions.create({
    model: config.llmModel,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    response_format: zodResponseFormat(schema, 'sql_answer'),
  });

  const content = response.choices[0]?.message?.content ?? '';
  return { data: schema.parse(JSON.parse(content)), usage: response.usage };
}