// req.record is set by the ownRecord middleware.
import * as Family from '../models/family.model.js';
import { validateFamilyMember } from '../utils/validators.js';

export async function list(req, res) {
  res.json(await Family.findAll(req.userId));
}

export async function create(req, res) {
  res.status(201).json(await Family.create(req.userId, validateFamilyMember(req.body)));
}

export async function update(req, res) {
  res.json(await Family.update(req.record.id, validateFamilyMember(req.body)));
}

export async function remove(req, res) {
  await Family.remove(req.record.id);
  res.status(204).end();
}
