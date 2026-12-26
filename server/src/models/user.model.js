import { pool } from '../db/pool.js';

// Note: password_hash is never in this list, so it cannot leak into a response.
const PUBLIC_COLUMNS = 'id, name, email, district, created_at';

export async function create({ name, email, passwordHash, district }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, district)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, district],
  );
  return rows[0];
}

export async function findById(id) {
  const { rows } = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0];
}

export async function findByEmail(email) {
  const { rows } = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE email = $1`, [email]);
  return rows[0];
}

// Only for login: the hash is needed to check the password.
export async function findByEmailWithHash(email) {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_COLUMNS}, password_hash FROM users WHERE email = $1`,
    [email],
  );
  return rows[0];
}
