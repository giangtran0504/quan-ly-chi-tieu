import mongoose, { Document, Schema } from 'mongoose';

export interface IWallet extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  bankName?: string;
  accountNumber?: string;
  openingBalance: number;
  currentBalance: number;
  startDate: Date;
}

const WalletSchema = new Schema<IWallet>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  bankName: { type: String },
  accountNumber: { type: String },
  openingBalance: { type: Number, required: true, default: 0 },
  currentBalance: { type: Number, required: true, default: 0 },
  startDate: { type: Date, required: true, default: Date.now }
}, { timestamps: true });

export default mongoose.model<IWallet>('Wallet', WalletSchema);
