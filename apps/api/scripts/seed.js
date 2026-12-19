import { config } from '../src/config.js';
import { connectDatabase, disconnectDatabase } from '../src/db.js';
import { Lot } from '../src/models/lot.js';
import { makeDemoLots } from '../src/fixtures/demo.js';

try {
  await connectDatabase(config.mongoUri);
  if (await Lot.exists({})) {
    console.log('Seed skipped because the collection already contains stock lots.');
  } else {
    const samples = makeDemoLots();
    await Lot.insertMany(samples);
    console.log(`Inserted ${samples.length} sample stock lots.`);
  }
} catch (error) {
  console.error('Could not seed the database.', error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
