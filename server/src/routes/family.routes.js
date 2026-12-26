// All addresses here start with /api/family and need a login (see app.js).
import { Router } from 'express';
import * as family from '../controllers/family.controller.js';
import { ownRecord } from '../middleware/ownRecord.js';
import { findById } from '../models/family.model.js';

const router = Router();
const ownFamily = ownRecord(findById);

router.get('/', family.list);
router.post('/', family.create);
router.put('/:id', ownFamily, family.update);
router.delete('/:id', ownFamily, family.remove);

export default router;
