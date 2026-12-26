import { pool } from '../db/pool.js';

// month looks like '2026-12'
export async function findByMonth(userId, month) {
  const { rows } = await pool.query(
    `SELECT day, mood, note FROM moods
     WHERE user_id = $1 AND to_char(day, 'YYYY-MM') = $2
     ORDER BY day`,
    [userId, month],
  );
  return rows;
}

// Saves a new mood, or replaces the old one if this day already has it.
export async function save(userId, day, { mood, note }) {
  const { rows } = await pool.query(
    `INSERT INTO moods (user_id, day, mood, note)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, day) DO UPDATE SET mood = $3, note = $4
     RETURNING day, mood, note`,
    [userId, day, mood, note],
  );
  return rows[0];
}

// Returns true if there was something to delete.
export async function remove(userId, day) {
  const result = await pool.query('DELETE FROM moods WHERE user_id = $1 AND day = $2', [userId, day]);
  return result.rowCount > 0;
}
