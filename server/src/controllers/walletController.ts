import type { Request, Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import Wallet from '../models/Wallet.js';

export const createWallet = async (req: Request, res: Response) => {
  try {
    const { name, bankName, accountNumber, openingBalance, startDate } = req.body;
    const userId = (req as AuthRequest).user?.id;

    const wallet = await Wallet.create({
      userId,
      name,
      bankName,
      accountNumber,
      openingBalance: Number(openingBalance) || 0,
      currentBalance: Number(openingBalance) || 0,
      startDate
    });

    res.status(201).json(wallet);
  } catch (error) {
    res.status(500).json({ message: 'Error creating wallet', error });
  }
};

export const getWallets = async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;
    const wallets = await Wallet.find({ userId }).sort({ createdAt: -1 });
    
    // Calculate total balance across all wallets
    const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.currentBalance, 0);

    res.status(200).json({ wallets, totalBalance });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching wallets', error });
  }
};
