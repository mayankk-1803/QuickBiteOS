import mongoose from 'mongoose';

const authSessionSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  email: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { collection: 'auth_sessions', versionKey: false });

export const AuthSession = mongoose.model('AuthSession', authSessionSchema);
