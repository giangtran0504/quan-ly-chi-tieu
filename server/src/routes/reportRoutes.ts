import { Router } from 'express';
import { getStatement } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

// GET /api/reports/statement?walletId=123&fromDate=2024-03-01&toDate=2024-03-31
router.get('/statement', getStatement);

export default router;
