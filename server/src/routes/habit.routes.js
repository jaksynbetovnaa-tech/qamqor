// All addresses here start with /api/habits and need a login (see app.js).
import { Router } from 'express';
import * as habits from '../controllers/habit.controller.js';
import { ownRecord } from '../middleware/ownRecord.js';
import { findById } from '../models/habit.model.js';

const router = Router();
const ownHabit = ownRecord(findById);

router.get('/', habits.list);
router.post('/', habits.create);
router.patch('/:id', ownHabit, habits.rename);
router.delete('/:id', ownHabit, habits.remove);

router.put('/:id/checks/:day', ownHabit, habits.check);
router.delete('/:id/checks/:day', ownHabit, habits.uncheck);

export default router;
