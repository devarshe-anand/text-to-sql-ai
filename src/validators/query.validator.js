import { z } from 'zod';

export const querySchema = z.object({
  question: z
    .string({
      error: (issue) =>
        issue.input === undefined ? 'question is required' : 'question must be a string',
    })
    .trim()
    .min(3, 'question must be at least 3 characters')
    .max(500, 'question must be at most 500 characters'),
});





























