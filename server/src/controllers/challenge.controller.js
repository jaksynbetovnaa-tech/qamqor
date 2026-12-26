import * as Challenge from '../models/challenge.model.js';
import { parseDay } from '../utils/validators.js';

export async function show(req, res) {
  const day = parseDay(req.query.day);
  const [mine, top] = await Promise.all([
    Challenge.findMine(day, req.userId),
    Challenge.findTop(day, req.userId),
  ]);
  res.json({ ...mine, top });
}

export async function join(req, res) {
  await Challenge.join(req.userId);
  res.status(204).end();
}

export async function leave(req, res) {
  await Challenge.leave(req.userId);
  res.status(204).end();
}
