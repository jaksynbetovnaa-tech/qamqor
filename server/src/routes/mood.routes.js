// All addresses here start with /api/moods and need a login (see app.js).
import { Router } from 'express';
import * as moods from '../controllers/mood.controller.js';

const router = Router();

router.get('/', moods.list);
router.put('/:day', moods.save);
router.delete('/:day', moods.remove);

export default router;
