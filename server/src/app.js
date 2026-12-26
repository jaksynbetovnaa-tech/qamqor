// Builds the Express app: middleware first, then routes, then error handling.
import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { pool } from './db/pool.js';
import { requireAuth } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { getAir } from './services/air.js';
import authRoutes from './routes/auth.routes.js';
import moodRoutes from './routes/mood.routes.js';
import habitRoutes from './routes/habit.routes.js';
import labRoutes from './routes/lab.routes.js';
import placeRoutes from './routes/place.routes.js';
import familyRoutes from './routes/family.routes.js';
import planRoutes from './routes/plan.routes.js';
import tourRoutes from './routes/tour.routes.js';
import challengeRoutes from './routes/challenge.routes.js';
import chatRoutes from './routes/chat.routes.js';

export const app = express();

// Only the React app's address may call this API from a browser.
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '100kb' }));

// Open for everyone
app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', database: 'connected' });
});
app.get('/api/air', async (req, res) => res.json(await getAir()));
app.use('/api/auth', authRoutes);

// Personal data: a login is needed
app.use('/api/moods', requireAuth, moodRoutes);
app.use('/api/habits', requireAuth, habitRoutes);
app.use('/api/labs', requireAuth, labRoutes);
app.use('/api/places', requireAuth, placeRoutes);
app.use('/api/family', requireAuth, familyRoutes);
app.use('/api/plans', requireAuth, planRoutes);
app.use('/api/tours', requireAuth, tourRoutes);
app.use('/api/challenge', requireAuth, challengeRoutes);
app.use('/api/chat', requireAuth, chatRoutes);
app.use('/api', notFound);

// In production the same server also gives out the built React app.
const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: clientDist }));
}

app.use(notFound);
app.use(errorHandler);
