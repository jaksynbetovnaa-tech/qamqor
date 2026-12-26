import { pool } from '../db/pool.js';

// Points of every user for the week that ends on "day" ($1).
// One marked habit = 10 points, but not more than 5 habits a day.
const WEEK_POINTS = `
  SELECT user_id, (SUM(LEAST(marks, 5)) * 10)::int AS points
  FROM (
    SELECT h.user_id, c.day, count(*) AS marks
    FROM habit_checks c
    JOIN habits h ON h.id = c.habit_id
    WHERE c.day > $1::date - 7 AND c.day <= $1::date
    GROUP BY h.user_id, c.day
  ) AS days
  GROUP BY user_id`;

// Only first names are shown to other people.
export async function findTop(day, userId) {
  const { rows } = await pool.query(
    `SELECT split_part(u.name, ' ', 1) AS name, COALESCE(p.points, 0) AS points, u.id = $2 AS is_me
     FROM challenge_members m
     JOIN users u ON u.id = m.user_id
     LEFT JOIN (${WEEK_POINTS}) p ON p.user_id = u.id
     ORDER BY points DESC, name
     LIMIT 10`,
    [day, userId],
  );
  return rows;
}

export async function findMine(day, userId) {
  const { rows } = await pool.query(
    `SELECT COALESCE((SELECT points FROM (${WEEK_POINTS}) p WHERE user_id = $2), 0) AS points,
            EXISTS (SELECT 1 FROM challenge_members WHERE user_id = $2) AS joined`,
    [day, userId],
  );
  return rows[0];
}

export async function join(userId) {
  await pool.query('INSERT INTO challenge_members (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [userId]);
}

export async function leave(userId) {
  await pool.query('DELETE FROM challenge_members WHERE user_id = $1', [userId]);
}
