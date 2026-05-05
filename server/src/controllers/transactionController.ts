import type { Request, Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import Transaction, { TransactionType } from '../models/Transaction.js';
import Wallet from '../models/Wallet.js';

export const addTransaction = async (req: Request, res: Response) => {
  try {
    const { walletId, type, amount, category, date, note } = req.body;
    const userId = (req as AuthRequest).user?.id;
    const numericAmount = Number(amount);

    // 1. Fetch wallet and verify ownership
    const wallet = await Wallet.findOne({ _id: walletId, userId });
    if (!wallet) {
      return res.status(404).json({ message: 'Wallet not found or unauthorized' });
    }

    if (numericAmount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than zero' });
    }

    // 2. Strict Auto-Calculation & Validation
    if (type === TransactionType.EXPENSE) {
      // REQUIREMENT: Block expense if amount exceeds current wallet balance
      if (numericAmount > wallet.currentBalance) {
        return res.status(400).json({ 
          message: 'Insufficient funds: Expense exceeds current wallet balance.' 
        });
      }
      wallet.currentBalance -= numericAmount;
    } else if (type === TransactionType.INCOME) {
      wallet.currentBalance += numericAmount;
    } else {
      return res.status(400).json({ message: 'Invalid transaction type' });
    }

    // 3. Save the Transaction
    const transaction = new Transaction({
      walletId,
      type,
      amount: numericAmount,
      category,
      date,
      note
    });

    await transaction.save();

    // 4. Save the updated Wallet Balance
    await wallet.save();

    res.status(201).json({ 
      transaction, 
      wallet: { id: wallet._id, newBalance: wallet.currentBalance } 
    });

  } catch (error) {
    res.status(500).json({ message: 'Error processing transaction', error });
  }
};

export const deleteTransaction = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 1. Find the transaction BEFORE deleting it so we know the amount
    const transaction = await Transaction.findById(id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // 2. Find the associated wallet
    const wallet = await Wallet.findById(transaction.walletId);
    if (wallet) {
      // 3. Reverse the math! 
      // If it was an expense, adding it back increases your balance.
      // If it was an income, removing it decreases your balance.
      if (transaction.type === 'EXPENSE') {
        wallet.currentBalance += transaction.amount; 
      } else if (transaction.type === 'INCOME') {
        wallet.currentBalance -= transaction.amount;
      }
      
      // Save the updated wallet balance
      await wallet.save(); 
    }

    // 4. Finally, delete the transaction record
    await Transaction.findByIdAndDelete(id);

    res.status(200).json({ message: 'Transaction deleted and balance updated' });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: 'Server Error' });
  }
};

export const updateTransaction = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amount, type, category, note, date } = req.body;

    // 1. Find the ORIGINAL transaction before making changes
    const oldTransaction = await Transaction.findById(id);
    if (!oldTransaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // 2. Find the associated wallet
    const wallet = await Wallet.findById(oldTransaction.walletId); // Or .wallet depending on your model
    if (!wallet) {
      return res.status(404).json({ message: 'Wallet not found' });
    }

    // 3. Reverse the OLD math
    if (oldTransaction.type === 'EXPENSE') {
      wallet.currentBalance += oldTransaction.amount; // Give the money back
    } else if (oldTransaction.type === 'INCOME') {
      wallet.currentBalance -= oldTransaction.amount; // Take the money away
    }

    // 4. Apply the NEW math
    // Ensure you use the parsed Number for the new amount
    const newAmount = Number(amount); 
    if (type === 'EXPENSE') {
      wallet.currentBalance -= newAmount; // Take the new amount away
    } else if (type === 'INCOME') {
      wallet.currentBalance += newAmount; // Add the new amount
    }

    // 5. Save the updated Wallet balance
    await wallet.save();

    // 6. Finally, update the Transaction record itself
    oldTransaction.amount = newAmount;
    oldTransaction.type = type;
    oldTransaction.category = category;
    oldTransaction.note = note;
    oldTransaction.date = date || oldTransaction.date;
    
    await oldTransaction.save();

    res.status(200).json({ 
      message: 'Transaction updated successfully', 
      transaction: oldTransaction 
    });

  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ message: 'Server Error' });
  }
};
