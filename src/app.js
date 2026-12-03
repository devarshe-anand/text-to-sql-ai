import express from 'express';
import { requestLogger } from './middleware/requestLogger.js';
import routes from './routes/index.js';

const app = express();

app.use(requestLogger);
app.use(express.json());

app.use(routes);

export default app;