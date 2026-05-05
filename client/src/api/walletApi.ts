import api from './axios';

export interface Wallet {
  _id: string;
  name: string;
  bankName?: string;
  accountNumber?: string;
  openingBalance: number;
  currentBalance: number;
  startDate: string;
}

export const getWallets = async () => {
  const response = await api.get('/wallets');
  return response.data;
};

export const createWallet = async (walletData: Partial<Wallet>) => {
  const response = await api.post('/wallets', walletData);
  return response.data;
};
