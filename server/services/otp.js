import { createHmac, randomBytes, randomInt } from 'node:crypto';
import { AuthChallenge } from '../models/AuthChallenge.js';
import { AuthSendLimit } from '../models/AuthSendLimit.js';
import { sendVerificationEmail } from './verificationEmail.js';

const digestCode = (email, requestId, code) =>
  createHmac('sha256', process.env.OTP_SECRET).update(JSON.stringify([email, requestId, code])).digest('hex');

export function createRequestId() {
  return randomBytes(24).toString('hex');
}

async function reserveSend(now) {
  // Bound total email traffic across server instances.
  const minute = Math.floor(now / 60_000);
  try {
    await AuthSendLimit.updateOne(
      { _id: minute, count: { $lt: 30 } },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((minute + 2) * 60_000) } },
      { upsert: true },
    );
    return true;
  } catch (error) {
    if (error.code === 11000) return false;
    throw error;
  }
}

export async function issueCode({ email, name, purpose, requestId }) {
  const now = Date.now();
  const code = randomInt(100_000, 1_000_000).toString();
  try {
    await AuthChallenge.updateOne(
      { _id: email, resendAt: { $lte: new Date(now) } },
      { $set: {
        requestId, purpose, name, digest: digestCode(email, requestId, code),
        attempts: 5, resendAt: new Date(now + 60_000), expiresAt: new Date(now + 10 * 60_000),
      } },
      { upsert: true },
    );
  } catch (error) {
    if (error.code === 11000) return { status: 429, error: 'Wait up to one minute before requesting another code.' };
    throw error;
  }

  if (!(await reserveSend(now))) {
    await AuthChallenge.deleteOne({ _id: email, requestId });
    return { status: 429, error: 'Too many emails requested. Try again in a minute.' };
  }
  try {
    await sendVerificationEmail(email, code);
  } catch (error) {
    await AuthChallenge.deleteOne({ _id: email, requestId });
    console.error('Verification email delivery failed:', error.message, error.cause?.code ?? '');
    if (error.providerStatus === 401 || error.providerStatus === 403) {
      return { status: 502, error: 'EmailJS rejected the server request. Check the EmailJS account API access settings.' };
    }
    return { status: 502, error: 'The email provider could not send the code. Please try again.' };
  }
  return { status: 200 };
}

export async function consumeCode({ email, requestId, code }) {
  const digest = digestCode(email, requestId, code);
  const active = { _id: email, requestId, expiresAt: { $gt: new Date() }, attempts: { $gt: 0 } };
  const challenge = await AuthChallenge.findOneAndUpdate(
    { ...active, digest },
    { $unset: { digest: '' } },
    { returnDocument: 'before' },
  ).lean();

  if (!challenge) {
    await AuthChallenge.updateOne(
      { ...active, digest: { $exists: true, $ne: digest } },
      { $inc: { attempts: -1 } },
    );
  }
  return challenge;
}
