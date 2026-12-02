import express, { json } from 'express';
import { requestLogger } from './middleware/requestLogger.js'

const app = express();

app.use(requestLogger);
app.use(express.json());


app.get('/health',(req, res)=>{
    res.status(200).json({
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    });
})



export default app;