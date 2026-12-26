import { pool } from '../db/pool.js';

// Every habit comes with a list of its checked days during the week that ends on "day".
export async function findAll(userId, day) {
  const { rows } = await pool.query(
    `SELECT h.id, h.title,
            COALESCE(json_agg(c.day ORDER BY c.day) FILTER (WHERE c.day IS NOT NULL), '[]') AS checks
     FROM habits h
     LEFT JOIN habit_checks c ON c.habit_id = h.id AND c.day > $2::date - 7 AND c.day <= $2::date
     WHERE h.user_id = $1
     GROUP BY h.id
     ORDER BY h.id`,
    [userId, day],
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query('SELECT id, user_id, title FROM habits WHERE id = $1', [id]);
  return rows[0];
}

export async function create(userId, title) {
  const { rows } = await pool.query('INSERT INTO habits (user_id, title) VALUES ($1, $2) RETURNING id, title', [userId, title]);
  return rows[0];
}

export async function rename(id, title) {
  const { rows } = await pool.query('UPDATE habits SET title = $2 WHERE id = $1 RETURNING id, title', [id, title]);
  return rows[0];
}

// The checked days are removed too (ON DELETE CASCADE).
export async function remove(id) {
  await pool.query('DELETE FROM habits WHERE id = $1', [id]);
}

export async function check(id, day) {
  await pool.query('INSERT INTO habit_checks (habit_id, day) VALUES ($1, $2) ON CONFLICT DO NOTHING', [id, day]);
}

export async function uncheck(id, day) {
  await pool.query('DELETE FROM habit_checks WHERE habit_id = $1 AND day = $2', [id, day]);
}
