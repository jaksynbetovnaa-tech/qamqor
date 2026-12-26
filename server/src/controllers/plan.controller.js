// req.record is set by the ownRecord middleware.
import * as Plan from '../models/plan.model.js';
import { validatePlan } from '../utils/validators.js';

export async function list(req, res) {
  res.json(await Plan.findAll(req.userId));
}

export async function create(req, res) {
  res.status(201).json(await Plan.create(req.userId, validatePlan(req.body)));
}

export async function update(req, res) {
  res.json(await Plan.update(req.record.id, validatePlan(req.body)));
}

export async function remove(req, res) {
  await Plan.remove(req.record.id);
  res.status(204).end();
}
