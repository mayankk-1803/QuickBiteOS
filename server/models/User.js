import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  email: { type: String, required: true },
  name: { type: String, required: true, maxlength: 100 },
  createdAt: { type: Date, required: true },
}, { collection: 'users', versionKey: false });

export const User = mongoose.model('User', userSchema);
