import { z } from 'zod';

const askSchema = z.object({
  question: z.string().trim().min(1).max(500),
});

export function validateAsk(req, res, next) {
  const result = askSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'question must be 1 to 500 characters' });
  }
  req.body = result.data;
  next();
}