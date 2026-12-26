// One shared pool of PostgreSQL connections for the whole app.
import pg from 'pg';
import { config } from '../config.js';

// DATE stays a plain 'YYYY-MM-DD' text, so time zones cannot shift the day.
// NUMERIC becomes a JS number (pg gives text by default).
const DATE_TYPE = 1082;
const NUMERIC_TYPE = 1700;
pg.types.setTypeParser(DATE_TYPE, (value) => value);
pg.types.setTypeParser(NUMERIC_TYPE, Number);

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

pool.on('error', (error) => console.error('Idle database connection failed:', error.message));

// Runs several queries as one unit: either all of them are saved or none.
export async function withTransaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
