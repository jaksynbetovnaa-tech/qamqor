import { pool } from '../db/pool.js';

const COLUMNS = 'id, text, topic, created_at';

// The last 100 messages, old to new.
export async function findAll(userId) {
  const { rows } = await pool.query(
    `SELECT * FROM (SELECT ${COLUMNS} FROM chat_messages WHERE user_id = $1 ORDER BY id DESC LIMIT 100) AS last ORDER BY id`,
    [userId],
  );
  return rows;
}

export async function create(userId, text, topic) {
  const { rows } = await pool.query(
    `INSERT INTO chat_messages (user_id, text, topic) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
    [userId, text, topic],
  );
  return rows[0];
}

export async function removeAll(userId) {
  await pool.query('DELETE FROM chat_messages WHERE user_id = $1', [userId]);
}
