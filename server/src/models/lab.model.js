import { pool } from '../db/pool.js';

const COLUMNS = 'id, user_id, marker, value, measured_on';

export async function findAll(userId) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM lab_results WHERE user_id = $1 ORDER BY measured_on, id`,
    [userId],
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM lab_results WHERE id = $1`, [id]);
  return rows[0];
}

export async function create(userId, { marker, value, measured_on }) {
  const { rows } = await pool.query(
    `INSERT INTO lab_results (user_id, marker, value, measured_on)
     VALUES ($1, $2, $3, $4)
     RETURNING ${COLUMNS}`,
    [userId, marker, value, measured_on],
  );
  return rows[0];
}

export async function update(id, { marker, value, measured_on }) {
  const { rows } = await pool.query(
    `UPDATE lab_results SET marker = $2, value = $3, measured_on = $4
     WHERE id = $1
     RETURNING ${COLUMNS}`,
    [id, marker, value, measured_on],
  );
  return rows[0];
}

export async function remove(id) {
  await pool.query('DELETE FROM lab_results WHERE id = $1', [id]);
}
