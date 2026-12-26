import { pool } from '../db/pool.js';

const COLUMNS = `id, user_id, name, age_group, is_sensitive, district`;

export async function findAll(userId) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM family_members WHERE user_id = $1 ORDER BY id`, [userId]);
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM family_members WHERE id = $1`, [id]);
  return rows[0];
}

export async function create(userId, { name, age_group, is_sensitive, district }) {
  const { rows } = await pool.query(
    `INSERT INTO family_members (user_id, name, age_group, is_sensitive, district)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COLUMNS}`,
    [userId, name, age_group, is_sensitive, district],
  );
  return rows[0];
}

export async function update(id, { name, age_group, is_sensitive, district }) {
  const { rows } = await pool.query(
    `UPDATE family_members
     SET name = $2, age_group = $3, is_sensitive = $4, district = $5
     WHERE id = $1
     RETURNING ${COLUMNS}`,
    [id, name, age_group, is_sensitive, district],
  );
  return rows[0];
}

export async function remove(id) {
  await pool.query('DELETE FROM family_members WHERE id = $1', [id]);
}
