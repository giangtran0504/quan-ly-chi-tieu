import mongoose, { Document, Schema } from 'mongoose';

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export interface ITransaction extends Document {
  walletId: mongoose.Types.ObjectId;
  type: TransactionType;
  amount: number;
  category: string;
  date: Date;
  note?: string;
}

const TransactionSchema = new Schema<ITransaction>({
  walletId: { type: Schema.Types.ObjectId, ref: 'Wallet', required: true, index: true },
  type: { type: String, enum: Object.values(TransactionType), required: true },
  amount: { type: Number, required: true, min: 0 },
  category: { type: String, required: true },
  date: { type: Date, required: true, default: Date.now },
  note: { type: String }
}, { timestamps: true });

// Index for faster reporting queries (Sao kê)
TransactionSchema.index({ walletId: 1, date: -1 });

export default mongoose.model<ITransaction>('Transaction', TransactionSchema);
