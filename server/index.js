import { app } from './app.js';
import { connectDB } from './lib/connectDB.js';

const { PORT, HOST } = process.env;
const port = Number(PORT);
if (!HOST || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Set HOST and a valid PORT in the server environment.');
}

await connectDB();
app.listen(port, HOST, () => {
  console.log(`QuikBite auth server listening on port ${port}`);
});
