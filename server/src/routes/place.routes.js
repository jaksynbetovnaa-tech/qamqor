// All addresses here start with /api/places and need a login (see app.js).
import { Router } from 'express';
import * as places from '../controllers/place.controller.js';

const router = Router();

router.get('/', places.list);
router.post('/:id/save', places.save);
router.delete('/:id/save', places.unsave);

export default router;
