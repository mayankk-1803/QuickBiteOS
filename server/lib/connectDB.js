import mongoose from 'mongoose';
import { AuthChallenge } from '../models/AuthChallenge.js';
import { AuthSession } from '../models/AuthSession.js';
import { AuthSendLimit } from '../models/AuthSendLimit.js';

export async function connectDB() {
  const { MONGODB_URI, MONGODB_DB = 'quikbite_os', OTP_SECRET } = process.env;
  if (!MONGODB_URI || !/^[a-f0-9]{64}$/i.test(OTP_SECRET ?? '')) {
    throw new Error('Set MONGODB_URI and a 32-byte hexadecimal OTP_SECRET.');
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      dbName: MONGODB_DB,
      serverSelectionTimeoutMS: 5000,
      autoCreate: false,
      autoIndex: false,
    });
    await Promise.all([
      AuthChallenge.createIndexes(),
      AuthSession.createIndexes(),
      AuthSendLimit.createIndexes(),
    ]);
  } catch (error) {
    await mongoose.disconnect();
    throw error;
  }
}
