import { createHash, randomBytes } from 'node:crypto';
import { AuthSession } from '../models/AuthSession.js';

const cookieName = 'quikbite_session';
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};
const sessionAge = 7 * 24 * 60 * 60 * 1000;
const hashToken = (token) => createHash('sha256').update(token).digest('hex');

function sessionId(req) {
  const token = req.headers.cookie?.match(/(?:^|;\s*)quikbite_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  return token ? hashToken(token) : null;
}

export async function startSession(req, res, email) {
  const token = randomBytes(32).toString('hex');
  await AuthSession.create({
    _id: hashToken(token), email, expiresAt: new Date(Date.now() + sessionAge),
  });
  const previousSession = sessionId(req);
  if (previousSession) await AuthSession.deleteOne({ _id: previousSession });
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionAge });
}

export async function findSession(req) {
  const id = sessionId(req);
  return id ? AuthSession.findOne({ _id: id, expiresAt: { $gt: new Date() } }).lean() : null;
}

export async function endSession(req, res) {
  const id = sessionId(req);
  if (id) await AuthSession.deleteOne({ _id: id });
  res.clearCookie(cookieName, cookieOptions);
}
