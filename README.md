# Qamqor

A diary for your mind and body, with the air quality of Almaty. *Qamqor* means "care" in Kazakh.

CSE8603 Web Application Development, final project. Author: Ayana Baikonyr, Satbayev University.

This is a full-stack continuation of the semester UI/UX prototype "Qamqor" by Razaqi Madina and Baikonyr Ayana.

## 1. Goal and main features

**Problem.** Students in Almaty live with winter smog, stress and tiredness. Their mood notes, blood tests and air quality are in different places, so it is hard to see the whole picture or to explain it to a doctor.

**Goal.** One private website where a person marks a mood, saves blood tests, keeps small habits and sees when the air is clean.

**Features**

- Register and log in; every user sees only their own records
- **Home:** the day index made of mood, habits and air
- **Mood:** a calendar with one mood and a note for each day
- **Support chat:** ready answers found by key words, with free helplines. It is not AI, and the page says so
- **Calm:** breathing timer, short meditations and sounds made by the browser
- **Body:** blood test results with a chart and the typical range
- **Doctor:** own calendar of visits and health checks
- **Air:** air quality now, a 48-hour forecast and the cleanest 3 hours to open the windows
- **Family:** advice for close people based on the air right now
- **Go:** places for a walk and example tours with a limited number of places
- **Habits:** marks for 7 days, points and a week challenge that people join by choice
- **Report:** one page for a doctor made from your own records, ready to print
- English and Russian, dark colours and a phone version

Qamqor does not make a diagnosis. It is a study project: tours are examples, and the app does not send anything to a clinic.

## 2. Tech stack

| Part | Technology | Why |
| --- | --- | --- |
| Frontend | React, React Router, Vite | Many small interactive parts; components keep each one simple |
| Backend | Node.js, Express 5 | One language for both sides, simple REST routes |
| Database | PostgreSQL with `pg` | The data is related, so foreign keys and constraints protect it |
| Auth | bcrypt, JWT | Passwords are hashed; the API stores no sessions |
| Air data | [Open-Meteo](https://open-meteo.com/) with CAMS data | Free for non-commercial use, no key |
| Tests | Node.js test runner | Built in, no extra library |

## 3. Setup and run

You need **Node.js 20.19+ (or 22.12+)** and a running **PostgreSQL 14+**.

**Step 1.** Create the settings file:

```bash
cp server/.env.example server/.env
```

Fill in `server/.env`:

| Variable | Example | Meaning |
| --- | --- | --- |
| `PORT` | `4000` | API port (the Vite proxy expects 4000) |
| `DATABASE_URL` | `postgresql://postgres:YOUR_PASSWORD@localhost:5432/qamqor` | Database connection |
| `JWT_SECRET` | a long random text | Signs the tokens |
| `JWT_EXPIRES_IN` | `7d` | How long a login lasts |
| `CLIENT_ORIGIN` | `http://localhost:5173` | The only address allowed by CORS |

To make a random secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

**Step 2.** Run three commands in the project folder:

```bash
npm run install:all   # install all packages
npm run db:setup      # create the database, tables and sample data
npm run dev           # start the API (4000) and the website (5173)
```

Open <http://localhost:5173>.

> `npm run db:setup` deletes the old Qamqor tables. Run it again whenever you want fresh sample data.

**Demo accounts** (password for all: `password123`): `ayana@example.com`, `dana@example.com`, `timur@example.com`, `aliya@example.com`. All health values in the sample data are invented.

If the air service or the internet is not available, the app shows sample data and says so.

## 4. API endpoints

Send the token as `Authorization: Bearer <token>`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Check the API and the database |
| GET | `/api/air` | No | Air now, 48-hour forecast, the cleanest 3 hours |
| POST | `/api/auth/register` | No | Create an account, returns a token |
| POST | `/api/auth/login` | No | Log in, returns a token |
| GET | `/api/auth/me` | Yes | The current user |
| GET | `/api/moods?month=2026-12` | Yes | My moods in a month |
| PUT | `/api/moods/:day` | Yes | Save or replace the mood of a day |
| DELETE | `/api/moods/:day` | Yes | Delete the mood of a day |
| GET | `/api/labs` | Yes | My blood test results |
| POST | `/api/labs` | Yes | Add a result |
| PUT | `/api/labs/:id` | Owner | Update a result |
| DELETE | `/api/labs/:id` | Owner | Delete a result |
| GET | `/api/habits?day=2026-12-26` | Yes | My habits with marks for 7 days |
| POST | `/api/habits` | Yes | Add a habit |
| PATCH | `/api/habits/:id` | Owner | Rename a habit |
| DELETE | `/api/habits/:id` | Owner | Delete a habit and its marks |
| PUT | `/api/habits/:id/checks/:day` | Owner | Mark a day |
| DELETE | `/api/habits/:id/checks/:day` | Owner | Remove the mark |
| GET | `/api/places` | Yes | Places and my saved ones |
| POST | `/api/places/:id/save` | Yes | Save a place |
| DELETE | `/api/places/:id/save` | Yes | Remove it from my list |
| GET, POST | `/api/family` | Yes | My family, add a person |
| PUT, DELETE | `/api/family/:id` | Owner | Update or delete a person |
| GET, POST | `/api/plans` | Yes | Doctor visits and health checks, add one |
| PUT, DELETE | `/api/plans/:id` | Owner | Update (or mark as done), delete |
| GET | `/api/tours` | Yes | Future tours with free places |
| POST, DELETE | `/api/tours/:id/book` | Yes | Take a place, give it back |
| GET | `/api/challenge?day=2026-12-26` | Yes | My points and the table of the week |
| PUT, DELETE | `/api/challenge/me` | Yes | Join or leave the challenge |
| GET, POST, DELETE | `/api/chat` | Yes | Read the chat, send a message, clear it |

**Status codes**

| Code | When |
| --- | --- |
| 200, 201, 204 | Success, created, done (no body) |
| 400 | Wrong data, id or date |
| 401 | Not logged in, or wrong email or password |
| 403 | The record belongs to another person |
| 404 | Not found |
| 409 | Conflict: the record already exists, or a tour has no free places |

An error always looks like this (`fields` appears only for wrong form data):

```json
{ "error": "Please check the highlighted fields", "fields": { "title": "Habit must be 1 to 100 characters" } }
```

## 5. Screenshots

**Home**

![Home page: mood, body, air and habits today](docs/screenshots/home.png)

**Blood tests**

![Blood test results with a chart](docs/screenshots/body.png)

**Air**

![Air quality, forecast and example city map](docs/screenshots/air.png)

**Support chat**

![Support chat with ready answers](docs/screenshots/chat.png)

**Family**

![Advice for family members](docs/screenshots/family.png)

**Mood calendar**

![Mood calendar](docs/screenshots/mood.png)

## Database

```mermaid
erDiagram
  users ||--o{ moods : "marks"
  users ||--o{ lab_results : "adds"
  users ||--o{ habits : "keeps"
  habits ||--o{ habit_checks : "has"
  users ||--o{ saved_places : "saves"
  places ||--o{ saved_places : "is saved"
  users ||--o{ family_members : "cares for"
  users ||--o{ plans : "plans"
  users ||--o{ tour_bookings : "books"
  tours ||--o{ tour_bookings : "has"
  users ||--o| challenge_members : "joins"
  users ||--o{ chat_messages : "writes"
```

Tables: [`server/src/db/schema.sql`](server/src/db/schema.sql). Sample data: [`server/src/db/seed.sql`](server/src/db/seed.sql).

## Project structure

```text
client/src/
  api.js, useLoad.js   requests to the backend, loading data for a page
  i18n.js, ru.js       two languages: the function t() and Russian texts
  chatAnswers.js       ready answers of the chat
  sounds.js            calm sounds (Web Audio)
  context/             the logged-in user
  pages/               one file per page
  components/          menu, charts, map, timers, tours, challenge, form field
server/src/
  routes/              address -> controller
  middleware/          login check, owner check, errors
  controllers/         logic of each request
  models/              SQL queries
  services/air.js      air quality from Open-Meteo
  services/chatTopic.js  finds the topic of a chat message by key words
  db/                  connection, schema.sql, seed.sql
  utils/               validation, error class
server/tests/          API tests
docs/                  screenshots, Postman collection
```

## Testing

```bash
npm test
```

19 tests send real HTTP requests to the API. They use a separate database (`qamqor_test`) and a fake air service, so your data is not touched and no internet is needed.

**Postman:** import `docs/qamqor.postman_collection.json` right after `npm run db:setup` and run the requests from top to bottom. Login saves the token by itself.

## Deployment (optional)

In production Express also serves the built website, so one web service is enough (for example on Render, with a Neon database).

1. Build command: `npm run build`. Start command: `npm start`.
2. Set `DATABASE_URL`, `JWT_SECRET` and `CLIENT_ORIGIN` (the live address) in the service settings.
3. Once, from your computer: put the hosted `DATABASE_URL` in `server/.env` and run `npm run db:setup`.
