import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getCharts, getStats } from '../controllers/dashboardController';

const router = Router();

router.use(requireAuth);
router.get('/stats', getStats);
router.get('/charts', getCharts);

export default router;