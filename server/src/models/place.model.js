import { pool } from '../db/pool.js';

// "saved" is true if this user has saved the place.
export async function findAll(userId) {
  const { rows } = await pool.query(
    `SELECT p.id, p.name, p.area, p.is_nature, p.description, p.sample_aqi, p.map_x, p.map_y,
            s.user_id IS NOT NULL AS saved
     FROM places p
     LEFT JOIN saved_places s ON s.place_id = p.id AND s.user_id = $1
     ORDER BY p.id`,
    [userId],
  );
  return rows;
}

export async function exists(id) {
  const { rowCount } = await pool.query('SELECT 1 FROM places WHERE id = $1', [id]);
  return rowCount > 0;
}

export async function save(userId, placeId) {
  await pool.query('INSERT INTO saved_places (user_id, place_id) VALUES ($1, $2)', [userId, placeId]);
}

export async function unsave(userId, placeId) {
  const { rowCount } = await pool.query('DELETE FROM saved_places WHERE user_id = $1 AND place_id = $2', [userId, placeId]);
  return rowCount > 0;
}
