-- Qamqor database schema (PostgreSQL).
-- Running this file deletes the old tables and creates empty ones.

DROP TABLE IF EXISTS chat_messages, challenge_members, tour_bookings, tours, plans, family_members,
  saved_places, places, habit_checks, habits, lab_results, moods, users CASCADE;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL CHECK (length(trim(name)) >= 2),
  email         VARCHAR(255) NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash TEXT         NOT NULL,
  district      VARCHAR(20)  NOT NULL CHECK (district IN
                ('Alatau', 'Almaly', 'Auezov', 'Bostandyk', 'Medeu', 'Nauryzbay', 'Turksib', 'Zhetysu')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Mind: one mood a day. The double primary key does not allow a second one.
CREATE TABLE moods (
  user_id INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     DATE         NOT NULL,
  mood    VARCHAR(10)  NOT NULL CHECK (mood IN ('calm', 'good', 'tired', 'anxious', 'drained')),
  note    VARCHAR(500) NOT NULL DEFAULT '',
  PRIMARY KEY (user_id, day)
);

-- Body: blood test results that the user types in.
CREATE TABLE lab_results (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  marker      VARCHAR(20)   NOT NULL CHECK (marker IN ('ferritin', 'vitamin_d', 'hemoglobin', 'tsh', 'glucose')),
  value       NUMERIC(7, 2) NOT NULL CHECK (value > 0),
  measured_on DATE          NOT NULL,
  UNIQUE (user_id, marker, measured_on)
);

-- Habits: one habit has many checked days.
CREATE TABLE habits (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      VARCHAR(100) NOT NULL CHECK (length(trim(title)) > 0),
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX habits_user_idx ON habits (user_id);

CREATE TABLE habit_checks (
  habit_id INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  day      DATE    NOT NULL,
  PRIMARY KEY (habit_id, day)
);

-- Air and Go: points on the map. sample_aqi is example data, not live data.
CREATE TABLE places (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(80) NOT NULL UNIQUE,
  area        VARCHAR(80) NOT NULL,
  is_nature   BOOLEAN     NOT NULL DEFAULT FALSE,
  description TEXT        NOT NULL DEFAULT '',
  sample_aqi  INTEGER     CHECK (sample_aqi >= 0),
  map_x       INTEGER,
  map_y       INTEGER
);

-- Many-to-many: a user saves many places, a place is saved by many users.
CREATE TABLE saved_places (
  user_id  INTEGER NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  place_id INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, place_id)
);

-- Family: people the user takes care of.
CREATE TABLE family_members (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name         VARCHAR(80) NOT NULL CHECK (length(trim(name)) > 0),
  age_group    VARCHAR(6)  NOT NULL CHECK (age_group IN ('child', 'adult', 'senior')),
  is_sensitive BOOLEAN     NOT NULL DEFAULT FALSE,
  district     VARCHAR(20) NOT NULL CHECK (district IN
               ('Alatau', 'Almaly', 'Auezov', 'Bostandyk', 'Medeu', 'Nauryzbay', 'Turksib', 'Zhetysu'))
);

CREATE INDEX family_members_user_idx ON family_members (user_id);

-- Doctor: visits (with time and place) and regular health checks.
CREATE TABLE plans (
  id      SERIAL PRIMARY KEY,
  user_id INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind    VARCHAR(5)   NOT NULL CHECK (kind IN ('visit', 'check')),
  title   VARCHAR(100) NOT NULL CHECK (length(trim(title)) > 0),
  day     DATE         NOT NULL,
  time    TIME,
  place   VARCHAR(100) NOT NULL DEFAULT '',
  is_done BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE INDEX plans_user_idx ON plans (user_id);

-- Tours and the people who joined them (many-to-many).
CREATE TABLE tours (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(100) NOT NULL,
  description TEXT         NOT NULL DEFAULT '',
  day         DATE         NOT NULL,
  start_time  TIME         NOT NULL,
  price       INTEGER      NOT NULL CHECK (price >= 0),
  spots       INTEGER      NOT NULL CHECK (spots > 0)
);

CREATE TABLE tour_bookings (
  tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (tour_id, user_id)
);

-- Challenge: only people who agreed to show their points.
CREATE TABLE challenge_members (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
);

-- Chat: the user's message and the topic of the ready answer.
CREATE TABLE chat_messages (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text       VARCHAR(1000) NOT NULL CHECK (length(trim(text)) > 0),
  topic      VARCHAR(10)   NOT NULL,
  created_at TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX chat_messages_user_idx ON chat_messages (user_id);
