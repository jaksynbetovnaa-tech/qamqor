// npm run db:setup -> creates the database if needed, then runs schema.sql and seed.sql.
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { config } from '../config.js';

const MISSING_DATABASE = '3D000';

async function connect(connectionString) {
  const client = new pg.Client({ connectionString });
  await client.connect();
  return client;
}

async function createDatabase() {
  const url = new URL(config.databaseUrl);
  const name = url.pathname.slice(1);
  url.pathname = '/postgres';
  const admin = await connect(url.toString());
  await admin.query(`CREATE DATABASE ${pg.escapeIdentifier(name)}`);
  await admin.end();
  console.log(`Created database "${name}"`);
}

export async function setupDatabase({ seed = true } = {}) {
  let client;
  try {
    client = await connect(config.databaseUrl);
  } catch (error) {
    if (error.code !== MISSING_DATABASE) throw error;
    await createDatabase();
    client = await connect(config.databaseUrl);
  }

  try {
    for (const file of seed ? ['schema.sql', 'seed.sql'] : ['schema.sql']) {
      await client.query(await readFile(new URL(file, import.meta.url), 'utf8'));
    }
  } finally {
    await client.end();
  }
}

// Run only when started from the command line, not when imported by the tests.
if (process.argv[1]?.endsWith('setup.js')) {
  try {
    await setupDatabase();
    console.log('Database is ready. Demo login: ayana@example.com / password123');
  } catch (error) {
    console.error('Database setup failed:', error.message || error.code);
    console.error('Check that PostgreSQL is running and DATABASE_URL in server/.env is correct.');
    process.exitCode = 1;
  }
}
