import mongoose from 'mongoose';

const authSendLimitSchema = new mongoose.Schema({
  _id: { type: Number, required: true },
  count: { type: Number, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { collection: 'auth_send_limits', versionKey: false });

export const AuthSendLimit = mongoose.model('AuthSendLimit', authSendLimitSchema);
