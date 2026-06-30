import { AppData, BudgetSummary, Transaction } from '../types';

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getBudgetSummary(transactions: Transaction[]): BudgetSummary {
  const income = transactions.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);

  return {
    income,
    expenses,
    available: income - expenses
  };
}

export function upsertTransaction(data: AppData, transaction: Transaction): AppData {
  return {
    ...data,
    transactions: [transaction, ...data.transactions]
  };
}
