import { AppError } from '../utils/AppError.js';

export function validate(schema) {
  
  return (req, res, next) => {
    console.log('content-type:', req.headers['content-type'], '| body:', req.body);
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError('Validation failed', 400, details));
    }

    req.body = result.data;
    next();
  };
}