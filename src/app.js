import express from 'express';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';
import aiRoutes from './routes/ai.routes.js';

const app = express();

app.use(requestLogger);
app.use(express.json());
app.use('/api/ai', aiRoutes);
app.use(routes);

app.use(notFound);
app.use(errorHandler);

export default app;