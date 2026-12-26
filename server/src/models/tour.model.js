import { pool, withTransaction } from '../db/pool.js';

// Future tours with the number of people and a mark if this user has joined.
export async function findUpcoming(userId) {
  const { rows } = await pool.query(
    `SELECT t.id, t.title, t.description, t.day, to_char(t.start_time, 'HH24:MI') AS start_time, t.price, t.spots,
            count(b.user_id)::int AS joined_count,
            COALESCE(bool_or(b.user_id = $1), FALSE) AS joined
     FROM tours t
     LEFT JOIN tour_bookings b ON b.tour_id = t.id
     WHERE t.day >= CURRENT_DATE
     GROUP BY t.id
     ORDER BY t.day, t.id`,
    [userId],
  );
  return rows;
}

// Returns 'booked', 'full' or 'missing'.
// FOR UPDATE locks the tour: if two people want the last place at the same moment,
// the second one waits, so the place cannot be taken twice.
export async function book(tourId, userId) {
  return withTransaction(async (client) => {
    const tour = await client.query('SELECT spots FROM tours WHERE id = $1 AND day >= CURRENT_DATE FOR UPDATE', [tourId]);
    if (tour.rowCount === 0) return 'missing';
    const booked = await client.query('SELECT user_id FROM tour_bookings WHERE tour_id = $1', [tourId]);
    const alreadyIn = booked.rows.some((row) => row.user_id === userId);
    if (!alreadyIn && booked.rowCount >= tour.rows[0].spots) return 'full';
    // A second booking of the same user breaks the primary key, and errorHandler answers 409.
    await client.query('INSERT INTO tour_bookings (tour_id, user_id) VALUES ($1, $2)', [tourId, userId]);
    return 'booked';
  });
}

export async function cancel(tourId, userId) {
  const { rowCount } = await pool.query('DELETE FROM tour_bookings WHERE tour_id = $1 AND user_id = $2', [tourId, userId]);
  return rowCount > 0;
}
