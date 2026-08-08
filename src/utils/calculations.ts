import { AppData, BudgetSummary, CategoryProgressItem, Friend, MonthlyBudgetSnapshot, OpenAmount, SavingsGoalCardData, Transaction } from '../types';

export interface TransactionOpenAmountPayload {
  friendId: string;
  direction: OpenAmount['direction'];
  amount: number;
  reason: string;
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getBudgetSummary(transactions: Transaction[], openAmounts: OpenAmount[] = []): BudgetSummary {
  // Budgetwerte werden aus Transaktionen und offenen Betraegen berechnet.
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

export function getMonthlyBudgetSnapshot(transactions: Transaction[], referenceDate = new Date()): MonthlyBudgetSnapshot {
  const monthlyTransactions = getTransactionsForMonth(transactions, referenceDate);
  const income = monthlyTransactions.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const expenses = monthlyTransactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  const categoryCount = new Set(monthlyTransactions.filter(item => item.type === 'expense').map(item => item.category.trim() || 'Ohne Kategorie')).size;

  return {
    income,
    expenses,
    balance: income - expenses,
    transactionCount: monthlyTransactions.length,
    categoryCount
  };
}

export function getCategoryExpenseProgress(transactions: Transaction[], referenceDate = new Date()): CategoryProgressItem[] {
  const monthlyExpenses = getTransactionsForMonth(transactions, referenceDate).filter(item => item.type === 'expense');
  const totalExpenses = monthlyExpenses.reduce((sum, item) => sum + item.amount, 0);

  if (!totalExpenses) {
    return [];
  }

  const grouped = new Map<string, { amount: number; transactionCount: number }>();

  for (const item of monthlyExpenses) {
    const key = item.category.trim() || 'Ohne Kategorie';
    const current = grouped.get(key) ?? { amount: 0, transactionCount: 0 };

    grouped.set(key, {
      amount: current.amount + item.amount,
      transactionCount: current.transactionCount + 1
    });
  }

  return [...grouped.entries()]
    .map(([label, value]) => ({
      label,
      amount: value.amount,
      percentage: value.amount / totalExpenses,
      transactionCount: value.transactionCount
    }))
    .sort((left, right) => right.amount - left.amount);
}

export function getSuggestedSavingsGoal(summary: BudgetSummary, monthly: MonthlyBudgetSnapshot): SavingsGoalCardData {
  const targetAmount = Math.max(500, Math.ceil(Math.max(monthly.expenses, 300) / 250) * 250);
  const savedAmount = Math.max(summary.available, 0);
  const remainingAmount = Math.max(targetAmount - savedAmount, 0);
  const monthlyContribution = Math.max(monthly.balance, 0);

  return {
    title: 'Notfallpuffer',
    targetAmount,
    savedAmount,
    remainingAmount,
    monthlyContribution,
    progress: targetAmount > 0 ? Math.min(1, savedAmount / targetAmount) : 0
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

export function upsertTransactionWithOpenAmount(
  data: AppData,
  transaction: Transaction,
  openAmount?: TransactionOpenAmountPayload
): AppData {
  // Alte offene Betraege derselben Transaktion werden ersetzt.
  const nextData = upsertTransaction(data, transaction);
  const openAmountsWithoutPrevious = nextData.openAmounts.filter(item => item.sourceTransactionId !== transaction.id);

  if (!openAmount || !openAmount.friendId || openAmount.amount <= 0) {
    return {
      ...nextData,
      openAmounts: openAmountsWithoutPrevious
    };
  }

  return {
    ...nextData,
    openAmounts: [{
      id: createId('open'),
      friendId: openAmount.friendId,
      direction: openAmount.direction,
      amount: Math.round(openAmount.amount * 100) / 100,
      reason: openAmount.reason.trim() || transaction.description,
      status: 'open',
      createdAt: transaction.date,
      sourceTransactionId: transaction.id
    }, ...openAmountsWithoutPrevious]
  };
}

export function updateUserProfile(data: AppData, profile: { name: string; email: string; phone: string; avatarUri?: string; showOnMap?: boolean }): AppData {
  const name = profile.name.trim();
  const email = profile.email.trim().toLowerCase();
  const phone = profile.phone.trim();

  return {
    ...data,
    user: {
      ...data.user,
      name,
      email,
      phone,
      avatarUri: profile.avatarUri,
      showOnMap: profile.showOnMap ?? data.user.showOnMap,
      profileComplete: Boolean(name && email && phone)
    }
  };
}

export function updateUserMapConsent(data: AppData, showOnMap: boolean): AppData {
  return {
    ...data,
    user: {
      ...data.user,
      showOnMap
    }
  };
}

export function addFriend(data: AppData, friend: { name: string; email: string; phone: string; avatarUri?: string }): AppData {
  const email = friend.email.trim().toLowerCase();
  const phone = friend.phone.trim();
  const duplicate = data.friends.some(item => item.email.toLowerCase() === email || item.phone.trim() === phone);

  if (!friend.name.trim() || !email || !phone || duplicate) {
    return data;
  }

  const nextFriend: Friend = {
    id: createId('friend'),
    name: friend.name.trim(),
    email,
    phone,
    avatarUri: friend.avatarUri,
    status: 'accepted',
    createdAt: new Date().toISOString()
  };

  return {
    ...data,
    friends: [nextFriend, ...data.friends]
  };
}

export function updateUserPreferences(data: AppData, preferences: Partial<AppData['user']['preferences']>): AppData {
  return {
    ...data,
    user: {
      ...data.user,
      preferences: {
        ...data.user.preferences,
        ...preferences
      }
    }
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

function getTransactionsForMonth(transactions: Transaction[], referenceDate: Date): Transaction[] {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();

  return transactions.filter(item => {
    const current = new Date(item.date);
    return current.getFullYear() === year && current.getMonth() === month;
  });
}
