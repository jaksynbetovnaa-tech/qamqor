import * as Tour from '../models/tour.model.js';
import { ApiError } from '../utils/ApiError.js';
import { parseId } from '../utils/validators.js';

export async function list(req, res) {
  res.json(await Tour.findUpcoming(req.userId));
}

export async function book(req, res) {
  const result = await Tour.book(parseId(req.params.id), req.userId);
  if (result === 'missing') throw new ApiError(404, 'Tour not found');
  if (result === 'full') throw new ApiError(409, 'Sorry, there are no free places');
  res.status(201).json({ message: 'You joined the tour' });
}

export async function cancel(req, res) {
  if (!(await Tour.cancel(parseId(req.params.id), req.userId))) {
    throw new ApiError(404, 'You are not in this group');
  }
  res.status(204).end();
}
