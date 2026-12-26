-- Sample data. Every demo user has the password: password123
-- (stored as a bcrypt hash). Health values are invented. Dates are relative to today.

INSERT INTO users (name, email, password_hash, district) VALUES
  ('Ayana Baikonyr', 'ayana@example.com', '$2b$10$XneCl9Fk4JIGbgfc96Qr3uUd4hYzOJS0gN.RSL5nAspOWGpdqwkZS', 'Almaly'),
  ('Dana Serik',     'dana@example.com',  '$2b$10$XneCl9Fk4JIGbgfc96Qr3uUd4hYzOJS0gN.RSL5nAspOWGpdqwkZS', 'Medeu'),
  ('Timur Omarov',   'timur@example.com', '$2b$10$XneCl9Fk4JIGbgfc96Qr3uUd4hYzOJS0gN.RSL5nAspOWGpdqwkZS', 'Auezov'),
  ('Aliya Nurlan',   'aliya@example.com', '$2b$10$XneCl9Fk4JIGbgfc96Qr3uUd4hYzOJS0gN.RSL5nAspOWGpdqwkZS', 'Bostandyk');

INSERT INTO moods (user_id, day, mood, note) VALUES
  (1, CURRENT_DATE - 13, 'good',    'Slept well'),
  (1, CURRENT_DATE - 12, 'calm',    ''),
  (1, CURRENT_DATE - 11, 'tired',   'Heavy smog, headache in the evening'),
  (1, CURRENT_DATE - 9,  'anxious', 'Blood test tomorrow'),
  (1, CURRENT_DATE - 8,  'good',    ''),
  (1, CURRENT_DATE - 6,  'calm',    'Walk at Medeu, very clean air'),
  (1, CURRENT_DATE - 5,  'tired',   ''),
  (1, CURRENT_DATE - 4,  'drained', 'Two deadlines in one day'),
  (1, CURRENT_DATE - 3,  'tired',   'Smog again'),
  (1, CURRENT_DATE - 2,  'good',    'Finished the lab work'),
  (1, CURRENT_DATE - 1,  'calm',    'Breathing exercise before sleep helped'),
  (2, CURRENT_DATE - 1,  'good',    '');

INSERT INTO lab_results (user_id, marker, value, measured_on) VALUES
  (1, 'ferritin',   32,  CURRENT_DATE - 190), (1, 'ferritin',   21,  CURRENT_DATE - 100), (1, 'ferritin',   14,  CURRENT_DATE - 8),
  (1, 'vitamin_d',  34,  CURRENT_DATE - 190), (1, 'vitamin_d',  26,  CURRENT_DATE - 100), (1, 'vitamin_d',  19,  CURRENT_DATE - 8),
  (1, 'hemoglobin', 126, CURRENT_DATE - 190), (1, 'hemoglobin', 121, CURRENT_DATE - 100), (1, 'hemoglobin', 118, CURRENT_DATE - 8),
  (1, 'tsh',        2.3, CURRENT_DATE - 190), (1, 'tsh',        2.1, CURRENT_DATE - 8),
  (1, 'glucose',    4.8, CURRENT_DATE - 190), (1, 'glucose',    4.9, CURRENT_DATE - 8),
  (2, 'glucose',    5.1, CURRENT_DATE - 20);

INSERT INTO habits (user_id, title) VALUES
  (1, 'Check the air before I go out'),
  (1, '3 minutes of calm breathing'),
  (1, 'Drink enough water'),
  (1, 'Walk when the air is clean'),
  (2, 'Go to bed before midnight'),
  (3, 'Morning exercise'),
  (4, 'Read 10 pages');

INSERT INTO habit_checks (habit_id, day) VALUES
  (1, CURRENT_DATE - 6), (1, CURRENT_DATE - 5), (1, CURRENT_DATE - 4), (1, CURRENT_DATE - 2), (1, CURRENT_DATE - 1), (1, CURRENT_DATE),
  (2, CURRENT_DATE - 4), (2, CURRENT_DATE - 1),
  (3, CURRENT_DATE - 5), (3, CURRENT_DATE - 3), (3, CURRENT_DATE - 2), (3, CURRENT_DATE - 1), (3, CURRENT_DATE),
  (4, CURRENT_DATE - 6),
  (5, CURRENT_DATE - 4), (5, CURRENT_DATE - 3), (5, CURRENT_DATE - 1),
  (6, CURRENT_DATE - 6), (6, CURRENT_DATE - 5), (6, CURRENT_DATE - 4), (6, CURRENT_DATE - 3), (6, CURRENT_DATE - 2),
  (7, CURRENT_DATE - 2);

INSERT INTO places (name, area, is_nature, description, sample_aqi, map_x, map_y) VALUES
  ('Medeu',               'Medeu foothills',        TRUE,  'A high-mountain skating rink and walking paths at 1,691 m. In winter it is often above the city smog.', 12, 480, 300),
  ('Zvyozdnaya Polyana',  'Bostandyk foothills',    TRUE,  'A quiet walk among mountain spruce trees. Good after a hard study week.', 18, 190, 300),
  ('Mountain Sun',        'Upper foothills',        TRUE,  'An easy place with a wide view of the city. Nice for a short evening walk.', 58, 335, 275),
  ('Terrenkur',           'Medeu district',         TRUE,  'A flat path along the river, close to the centre. Check the air first: it is lower than Medeu.', 103, 420, 222),
  ('Butakovka waterfall', 'Butakovka gorge',        TRUE,  'A short forest trail to a waterfall. Wear warm shoes with good grip.', NULL, NULL, NULL),
  ('Kok-Zhailau',         'Ile-Alatau park',        TRUE,  'A mountain plateau for a full-day walk with friends. Start in the morning.', NULL, NULL, NULL),
  ('Bostandyk',           'Bostandyk district',     FALSE, '', 129, 105, 222),
  ('Satbayev University', 'Almaly district',        FALSE, '', 149, 300, 190),
  ('Al-Farabi University','Bostandyk district',     FALSE, '', 156, 200, 185),
  ('Abai and Seifullin',  'City centre',            FALSE, '', 155, 385, 140),
  ('Alatau',              'Lower part of the city', FALSE, '', 165, 110, 100),
  ('Turksib',             'North of the city',      FALSE, '', 171, 470, 80);

INSERT INTO saved_places (user_id, place_id) VALUES (1, 1);

INSERT INTO family_members (user_id, name, age_group, is_sensitive, district) VALUES
  (1, 'Alikhan', 'child',  TRUE,  'Turksib'),
  (1, 'Amina',   'senior', FALSE, 'Alatau');

INSERT INTO plans (user_id, kind, title, day, time, place, is_done) VALUES
  (1, 'visit', 'Therapist: discuss blood tests', CURRENT_DATE + 3,  '09:30', 'City polyclinic', FALSE),
  (1, 'visit', 'Dentist',                        CURRENT_DATE - 20, '15:00', 'Dental clinic',   TRUE),
  (1, 'check', 'Repeat ferritin and vitamin D',  CURRENT_DATE + 50, NULL,    '',                FALSE),
  (1, 'check', 'Measure blood pressure',         CURRENT_DATE - 2,  NULL,    '',                FALSE);

-- Example tours for the demo. They are not real offers.
INSERT INTO tours (title, description, day, start_time, price, spots) VALUES
  ('Medeu and Shymbulak in one day', 'A calm winter walk above the smog with hot tea.', CURRENT_DATE + 6,  '09:00', 6000,  10),
  ('Turgen waterfalls',              'A forest trail and two waterfalls. Easy for beginners.', CURRENT_DATE + 13, '08:00', 12500, 12),
  ('Charyn Canyon',                  'A long day trip to the Valley of Castles.', CURRENT_DATE + 20, '06:30', 16000, 3),
  ('Kolsai Lakes weekend',           'Two days near mountain lakes, one night in a guest house.', CURRENT_DATE + 27, '06:00', 38000, 8);

INSERT INTO tour_bookings (tour_id, user_id) VALUES (1, 2), (1, 3), (2, 1), (3, 2), (3, 3), (3, 4);

INSERT INTO challenge_members (user_id) VALUES (2), (3), (4);
