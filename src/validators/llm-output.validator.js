import { z } from 'zod';

export const sqlAnswerSchema = z.object({
  sql: z.string(),
  explanation: z.string(),
});