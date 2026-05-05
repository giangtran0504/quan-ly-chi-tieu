import { Router } from 'express';
import { createWallet, getWallets } from '../controllers/walletController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// All wallet routes are protected
router.use(protect);

router.post('/', createWallet);
router.get('/', getWallets);

export default router;
