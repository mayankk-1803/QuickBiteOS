import { Router, json } from 'express';
import { getSession, login, logout, register, verify } from '../controllers/auth.js';

export const authRouter = Router();

authRouter.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.vary('Origin');
  const origin = req.get('origin');
  const trustedOrigin = Boolean(origin && origin === process.env.FRONTEND_ORIGIN);
  if (trustedOrigin) {
    res.set({
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
  }
  if (req.method === 'OPTIONS') return res.status(trustedOrigin ? 204 : 403).end();
  if (req.method === 'POST' && (!req.is('application/json') ||
      (origin && !trustedOrigin) ||
      (!trustedOrigin && ['cross-site', 'same-site'].includes(req.get('sec-fetch-site'))))) {
    return res.status(403).json({ error: 'Send this request from the QuikBite app.' });
  }
  next();
}, json({ limit: '4kb' }));

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/verify', verify);
authRouter.get('/session', getSession);
authRouter.post('/logout', logout);
