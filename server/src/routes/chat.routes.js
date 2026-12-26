// All addresses here start with /api/chat and need a login (see app.js).
import { Router } from 'express';
import * as chat from '../controllers/chat.controller.js';

const router = Router();

router.get('/', chat.list);
router.post('/', chat.send);
router.delete('/', chat.clear);

export default router;
