import { pool } from '../db/pool.js';

const COLUMNS = `id, user_id, kind, title, day, to_char(time, 'HH24:MI') AS time, place, is_done`;

export async function findAll(userId) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM plans WHERE user_id = $1 ORDER BY day, time, id`, [userId]);
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM plans WHERE id = $1`, [id]);
  return rows[0];
}

export async function create(userId, { kind, title, day, time, place, is_done }) {
  const { rows } = await pool.query(
    `INSERT INTO plans (user_id, kind, title, day, time, place, is_done)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${COLUMNS}`,
    [userId, kind, title, day, time, place, is_done],
  );
  return rows[0];
}

export async function update(id, { kind, title, day, time, place, is_done }) {
  const { rows } = await pool.query(
    `UPDATE plans
     SET kind = $2, title = $3, day = $4, time = $5, place = $6, is_done = $7
     WHERE id = $1
     RETURNING ${COLUMNS}`,
    [id, kind, title, day, time, place, is_done],
  );
  return rows[0];
}

export async function remove(id) {
  await pool.query('DELETE FROM plans WHERE id = $1', [id]);
}
