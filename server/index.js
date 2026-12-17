import './lib/loadEnv.js';
import { app } from './app.js';
import { connectDB } from './lib/connectDB.js';

const port = Number(process.env.PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Set a valid PORT in the server environment.');
}

await connectDB();
app.listen(port, () => {
  console.log(`QuikBite auth server listening on port ${port}`);
});
