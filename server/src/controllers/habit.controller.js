// req.record is set by the ownRecord middleware.
import * as Habit from '../models/habit.model.js';
import { parseDay, validateHabit } from '../utils/validators.js';

export async function list(req, res) {
  res.json(await Habit.findAll(req.userId, parseDay(req.query.day)));
}

export async function create(req, res) {
  res.status(201).json(await Habit.create(req.userId, validateHabit(req.body)));
}

export async function rename(req, res) {
  res.json(await Habit.rename(req.record.id, validateHabit(req.body)));
}

export async function remove(req, res) {
  await Habit.remove(req.record.id);
  res.status(204).end();
}

export async function check(req, res) {
  await Habit.check(req.record.id, parseDay(req.params.day));
  res.status(204).end();
}

export async function uncheck(req, res) {
  await Habit.uncheck(req.record.id, parseDay(req.params.day));
  res.status(204).end();
}
