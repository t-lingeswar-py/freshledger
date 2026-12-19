import { config } from './config.js';
import { connectDatabase, disconnectDatabase } from './db.js';
import { createApp } from './app.js';

try {
  await connectDatabase(config.mongoUri);
  const server = createApp({ serveWeb: true }).listen(config.port, () => {
    console.log(`FreshLedger API listening on http://localhost:${config.port}`);
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    }));
  }
} catch (error) {
  console.error('Could not start FreshLedger. Check MONGO_URI and MongoDB availability.', error.message);
  process.exitCode = 1;
}
