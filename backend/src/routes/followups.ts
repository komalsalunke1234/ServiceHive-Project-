import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { todaysFollowUps, upcomingFollowUps } from '../controllers/followupController';

const router = Router();

router.use(requireAuth);
router.get('/today', todaysFollowUps);
router.get('/upcoming', upcomingFollowUps);

export default router;