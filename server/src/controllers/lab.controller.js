// req.record is set by the ownRecord middleware.
import * as Lab from '../models/lab.model.js';
import { validateLab } from '../utils/validators.js';

export async function list(req, res) {
  res.json(await Lab.findAll(req.userId));
}

export async function create(req, res) {
  res.status(201).json(await Lab.create(req.userId, validateLab(req.body)));
}

export async function update(req, res) {
  res.json(await Lab.update(req.record.id, validateLab(req.body)));
}

export async function remove(req, res) {
  await Lab.remove(req.record.id);
  res.status(204).end();
}
