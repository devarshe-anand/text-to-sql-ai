import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import { config } from '../config/env.js';

const client = new OpenAI({
  apiKey: config.llmApiKey,
  baseURL: config.llmBaseUrl,
  timeout: 20_000,
  maxRetries: 2,
});

async function createCompletion(systemPrompt, userMessage, options = {}) {
  const response = await client.chat.completions.create({
    model: config.llmModel,
    max_tokens: 2000,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    ...options,
  });

  console.log('LLM usage:', response.usage, response.choices[0]?.finish_reason);
  return response;
}

export async function askLlm(systemPrompt, userMessage) {
  const response = await createCompletion(systemPrompt, userMessage);
  return {
    text: response.choices[0]?.message?.content?.trim() ?? '',
    usage: response.usage,
  };
}

export async function askLlmJson(systemPrompt, userMessage, schema) {
  const response = await createCompletion(systemPrompt, userMessage, {
    response_format: zodResponseFormat(schema, 'sql_answer'),
  });
  const content = response.choices[0]?.message?.content ?? '';
  return { data: schema.parse(JSON.parse(content)), usage: response.usage };
}
