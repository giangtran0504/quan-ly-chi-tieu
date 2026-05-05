import { Router } from 'express';
import { addTransaction, updateTransaction, deleteTransaction } from '../controllers/transactionController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.post('/', addTransaction);
router.put('/:id', updateTransaction);

router.delete('/:id', deleteTransaction);

export default router;
