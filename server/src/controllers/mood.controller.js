import * as Mood from '../models/mood.model.js';
import { ApiError } from '../utils/ApiError.js';
import { parseDay, parseMonth, validateMood } from '../utils/validators.js';

export async function list(req, res) {
  res.json(await Mood.findByMonth(req.userId, parseMonth(req.query.month)));
}

export async function save(req, res) {
  const day = parseDay(req.params.day);
  res.json(await Mood.save(req.userId, day, validateMood(req.body)));
}

export async function remove(req, res) {
  if (!(await Mood.remove(req.userId, parseDay(req.params.day)))) {
    throw new ApiError(404, 'There is no mood for this day');
  }
  res.status(204).end();
}
