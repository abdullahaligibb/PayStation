export type TransactionType = 'income' | 'expense';
export type ScreenKey = 'home' | 'capture';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface AppData {
  user: User;
  transactions: Transaction[];
}

export interface BudgetSummary {
  income: number;
  expenses: number;
  available: number;
}
