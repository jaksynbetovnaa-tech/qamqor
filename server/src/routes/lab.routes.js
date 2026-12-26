// All addresses here start with /api/labs and need a login (see app.js).
import { Router } from 'express';
import * as labs from '../controllers/lab.controller.js';
import { ownRecord } from '../middleware/ownRecord.js';
import { findById } from '../models/lab.model.js';

const router = Router();
const ownLab = ownRecord(findById);

router.get('/', labs.list);
router.post('/', labs.create);
router.put('/:id', ownLab, labs.update);
router.delete('/:id', ownLab, labs.remove);

export default router;
