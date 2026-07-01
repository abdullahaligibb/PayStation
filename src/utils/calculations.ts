import { AppData, BudgetSummary, OpenAmount, Transaction } from '../types';

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getBudgetSummary(transactions: Transaction[], openAmounts: OpenAmount[] = []): BudgetSummary {
  const income = transactions.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  const activeOpenAmounts = openAmounts.filter(item => item.status === 'open');
  const receivable = activeOpenAmounts
    .filter(item => item.direction === 'receivable')
    .reduce((sum, item) => sum + item.amount, 0);
  const payable = activeOpenAmounts
    .filter(item => item.direction === 'payable')
    .reduce((sum, item) => sum + item.amount, 0);

  return {
    income,
    expenses,
    available: income - expenses - payable + receivable,
    receivable,
    payable,
    openBalance: receivable - payable
  };
}

export function upsertTransaction(data: AppData, transaction: Transaction): AppData {
  const exists = data.transactions.some(item => item.id === transaction.id);

  return {
    ...data,
    transactions: exists
      ? data.transactions.map(item => item.id === transaction.id ? transaction : item)
      : [transaction, ...data.transactions]
  };
}

export function deleteTransaction(data: AppData, transactionId: string): AppData {
  return {
    ...data,
    transactions: data.transactions.filter(item => item.id !== transactionId)
  };
}

export function splitBill(totalAmount: number, participantCount: number): number {
  if (totalAmount <= 0 || participantCount <= 0) {
    return 0;
  }

  return Math.round((totalAmount / participantCount) * 100) / 100;
}

export function createSharedBill(
  data: AppData,
  payload: { totalAmount: number; description: string; payerId: string; participantIds: string[] }
): AppData {
  if (payload.totalAmount <= 0 || payload.participantIds.length < 2) {
    return data;
  }

  const amountPerPerson = splitBill(payload.totalAmount, payload.participantIds.length);
  const now = new Date().toISOString();
  const sharedBill = {
    id: createId('bill'),
    totalAmount: payload.totalAmount,
    description: payload.description,
    payerId: payload.payerId,
    participantIds: payload.participantIds,
    amountPerPerson,
    date: now
  };

  const openAmounts = createOpenAmountsForBill(data.user.id, payload, amountPerPerson, now);

  return {
    ...data,
    sharedBills: [sharedBill, ...data.sharedBills],
    openAmounts: [...openAmounts, ...data.openAmounts]
  };
}

function createOpenAmountsForBill(
  userId: string,
  payload: { description: string; payerId: string; participantIds: string[] },
  amountPerPerson: number,
  createdAt: string
): OpenAmount[] {
  if (payload.payerId === userId) {
    return payload.participantIds
      .filter(participantId => participantId !== userId)
      .map(participantId => ({
        id: createId('open'),
        friendId: participantId,
        direction: 'receivable',
        amount: amountPerPerson,
        reason: payload.description,
        status: 'open',
        createdAt
      }));
  }

  if (!payload.participantIds.includes(userId)) {
    return [];
  }

  return [{
    id: createId('open'),
    friendId: payload.payerId,
    direction: 'payable',
    amount: amountPerPerson,
    reason: payload.description,
    status: 'open',
    createdAt
  }];
}

export function markOpenAmountPaid(data: AppData, openAmountId: string): AppData {
  return {
    ...data,
    openAmounts: data.openAmounts.map(item => item.id === openAmountId
      ? { ...item, status: 'paid', paidAt: new Date().toISOString() }
      : item)
  };
}
