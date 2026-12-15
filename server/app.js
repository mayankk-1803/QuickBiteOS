import express from 'express';
import { authRouter } from './routes/auth.js';

export const app = express();
app.disable('x-powered-by');
app.use('/api/auth', authRouter);

app.use((error, _req, res, _next) => {
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ error: 'Invalid request body.' });
  }
  console.error('Auth request failed:', error.name);
  return res.status(500).json({ error: 'Something went wrong. Please try again.' });
});
