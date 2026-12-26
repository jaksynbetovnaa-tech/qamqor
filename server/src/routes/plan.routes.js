// All addresses here start with /api/plans and need a login (see app.js).
import { Router } from 'express';
import * as plans from '../controllers/plan.controller.js';
import { ownRecord } from '../middleware/ownRecord.js';
import { findById } from '../models/plan.model.js';

const router = Router();
const ownPlan = ownRecord(findById);

router.get('/', plans.list);
router.post('/', plans.create);
router.put('/:id', ownPlan, plans.update);
router.delete('/:id', ownPlan, plans.remove);

export default router;
