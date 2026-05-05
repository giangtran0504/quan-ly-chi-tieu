import type { Request, Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import Transaction, { TransactionType } from '../models/Transaction.js';
import Wallet from '../models/Wallet.js';

export const getStatement = async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;
    const { walletId, fromDate, toDate } = req.query;

    if (!walletId || !fromDate || !toDate) {
      return res.status(400).json({ message: 'walletId, fromDate, and toDate are required' });
    }

    // 1. Verify wallet ownership
    const wallet = await Wallet.findOne({ _id: walletId, userId });
    if (!wallet) {
      return res.status(404).json({ message: 'Wallet not found' });
    }

    const start = new Date(fromDate as string);
    const end = new Date(toDate as string);
    
    // Set end date to end of the day for accurate inclusion
    end.setUTCHours(23, 59, 59, 999);

    // 2. Calculate Opening Balance for the period
    // Find all transactions that happened BEFORE the fromDate
    const priorTransactions = await Transaction.find({
      walletId,
      date: { $lt: start }
    });

    let priorIncome = 0;
    let priorExpense = 0;

    priorTransactions.forEach(tx => {
      if (tx.type === TransactionType.INCOME) priorIncome += tx.amount;
      if (tx.type === TransactionType.EXPENSE) priorExpense += tx.amount;
    });

    const periodOpeningBalance = wallet.openingBalance + priorIncome - priorExpense;

    // 3. Fetch transactions DURING the period
    const periodTransactions = await Transaction.find({
      walletId,
      date: { $gte: start, $lte: end }
    }).sort({ date: -1 }); // Newest first

    // 4. Calculate totals for the period
    let periodIncome = 0;
    let periodExpense = 0;

    periodTransactions.forEach(tx => {
      if (tx.type === TransactionType.INCOME) periodIncome += tx.amount;
      if (tx.type === TransactionType.EXPENSE) periodExpense += tx.amount;
    });

    // 5. Calculate Closing Balance
    const periodClosingBalance = periodOpeningBalance + periodIncome - periodExpense;

    // 6. Return the perfectly structured statement
    res.status(200).json({
      walletName: wallet.name,
      period: { from: start, to: end },
      statement: {
        openingBalance: periodOpeningBalance,
        totalIncome: periodIncome,
        totalExpense: periodExpense,
        closingBalance: periodClosingBalance,
      },
      transactions: periodTransactions
    });

  } catch (error) {
    res.status(500).json({ message: 'Error generating statement', error });
  }
};
