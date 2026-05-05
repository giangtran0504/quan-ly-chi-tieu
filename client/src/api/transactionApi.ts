import api from './axios';

export interface Transaction {
  _id: string;
  walletId: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
  date: string;
  note?: string;
}

export interface StatementResponse {
  walletName: string;
  period: { from: string; to: string };
  statement: {
    openingBalance: number;
    totalIncome: number;
    totalExpense: number;
    closingBalance: number;
  };
  transactions: Transaction[];
}

export const addTransaction = async (data: Partial<Transaction>) => {
  const response = await api.post('/transactions', data);
  return response.data;
};

export const getStatement = async (walletId: string, fromDate: string, toDate: string): Promise<StatementResponse> => {
  const response = await api.get('/reports/statement', {
    params: { walletId, fromDate, toDate }
  });
  return response.data;
};

export const editTransaction = async (id: string, transactionData: any) => {
  const response = await api.put(`/transactions/${id}`, transactionData);
  return response.data;
};

export const deleteTransaction = async (id: string) => {
  const response = await api.delete(`/transactions/${id}`);
  return response.data;
};
