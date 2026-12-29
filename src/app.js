import express from 'express';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';
import aiRoutes from './routes/ai.routes.js';
import generateRoutes from './routes/generate.routes.js';

const app = express();

app.use(requestLogger);
app.use(express.json());
app.use('/api/ai', aiRoutes);
app.use('/api/query/generate', generateRoutes);
app.use(routes);

app.use(notFound);
app.use(errorHandler);

export default app;




    










