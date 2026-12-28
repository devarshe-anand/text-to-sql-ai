import OpenAI from 'openai';
import { config } from '../config/env.js';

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