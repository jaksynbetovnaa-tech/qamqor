// All addresses here start with /api/challenge and need a login (see app.js).
import { Router } from 'express';
import * as challenge from '../controllers/challenge.controller.js';

const router = Router();

router.get('/', challenge.show);
router.put('/me', challenge.join);
router.delete('/me', challenge.leave);

export default router;
