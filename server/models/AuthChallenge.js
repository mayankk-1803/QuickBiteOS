import mongoose from 'mongoose';

const authChallengeSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  requestId: { type: String, required: true },
  purpose: { type: String, enum: ['register', 'login'], required: true },
  name: String,
  digest: String,
  attempts: { type: Number, required: true },
  resendAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { collection: 'auth_challenges', versionKey: false });

export const AuthChallenge = mongoose.model('AuthChallenge', authChallengeSchema);
