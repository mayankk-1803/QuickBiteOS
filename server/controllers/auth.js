import { User } from '../models/User.js';
import { consumeCode, createRequestId, issueCode } from '../services/otp.js';
import { endSession, findSession, startSession } from '../services/session.js';
import { isEmailConfigured } from '../services/verificationEmail.js';

function emailFrom(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

async function requestCode(req, res, purpose) {
  const email = emailFrom(req.body?.email);
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!email || (purpose === 'register' && (!name || name.length > 100))) {
    return res.status(400).json({ error: 'Enter a valid email and all required details.' });
  }
  if (!isEmailConfigured()) {
    return res.status(503).json({ error: 'Email delivery is not configured yet.' });
  }

  const requestId = createRequestId();
  if (purpose === 'login' && !(await User.exists({ _id: email }))) {
    return res.status(202).json({ requestId });
  }

  const { status, error } = await issueCode({ email, name, purpose, requestId });
  return res.status(status).json(error ? { error } : { requestId });
}

export const register = (req, res) => requestCode(req, res, 'register');
export const login = (req, res) => requestCode(req, res, 'login');

export async function verify(req, res) {
  const email = emailFrom(req.body?.email);
  const { requestId, code } = req.body ?? {};
  if (!email || typeof requestId !== 'string' || !/^[a-f0-9]{48}$/.test(requestId) ||
      typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: 'Enter the six-digit code from your email.' });
  }

  const challenge = await consumeCode({ email, requestId, code });
  if (!challenge) {
    return res.status(400).json({ error: 'This code is invalid or expired. Request a new one if needed.' });
  }
  if (challenge.purpose === 'register') {
    const result = await User.updateOne(
      { _id: email },
      { $setOnInsert: { email, name: challenge.name, createdAt: new Date() } },
      { upsert: true, runValidators: true },
    );
    if (!result.upsertedCount) {
      return res.status(409).json({ error: 'An account already exists. Please log in.' });
    }
  }

  await startSession(req, res, email);
  return res.json({ ok: true });
}

export async function getSession(req, res) {
  const session = await findSession(req);
  const user = session && await User.findById(session.email).select('name email').lean();
  if (!user) return res.status(401).json({ error: 'Please log in.' });
  return res.json({ name: user.name, email: user.email });
}

export async function logout(req, res) {
  await endSession(req, res);
  return res.status(204).end();
}
