import * as Place from '../models/place.model.js';
import { ApiError } from '../utils/ApiError.js';
import { parseId } from '../utils/validators.js';

export async function list(req, res) {
  res.json(await Place.findAll(req.userId));
}

// Saving the same place twice breaks the primary key, and errorHandler answers 409.
export async function save(req, res) {
  const id = parseId(req.params.id);
  if (!(await Place.exists(id))) throw new ApiError(404, 'Place not found');
  await Place.save(req.userId, id);
  res.status(201).json({ message: 'Saved' });
}

export async function unsave(req, res) {
  if (!(await Place.unsave(req.userId, parseId(req.params.id)))) {
    throw new ApiError(404, 'This place is not in your list');
  }
  res.status(204).end();
}
