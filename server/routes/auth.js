import { Router, json } from 'express';
import { getSession, login, logout, register, verify } from '../controllers/auth.js';

export const authRouter = Router();

authRouter.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'POST' && (!req.is('application/json') ||
      ['cross-site', 'same-site'].includes(req.get('sec-fetch-site')))) {
    return res.status(403).json({ error: 'Send this request from the QuikBite app.' });
  }
  next();
}, json({ limit: '4kb' }));

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/verify', verify);
authRouter.get('/session', getSession);
authRouter.post('/logout', logout);
