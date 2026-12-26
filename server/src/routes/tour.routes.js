// All addresses here start with /api/tours and need a login (see app.js).
import { Router } from 'express';
import * as tours from '../controllers/tour.controller.js';

const router = Router();

router.get('/', tours.list);
router.post('/:id/book', tours.book);
router.delete('/:id/book', tours.cancel);

export default router;
