import { describe, expect, it } from 'vitest';
import { demoData } from '../src/data/demoData';
import { addFriend, createSharedBill, deleteTransaction, getBudgetSummary, getCategoryExpenseProgress, getMonthlyBudgetSnapshot, getSuggestedSavingsGoal, markOpenAmountPaid, splitBill, updateUserPreferences, updateUserProfile, upsertTransaction, upsertTransactionWithOpenAmount } from '../src/utils/calculations';
import { Transaction } from '../src/types';

describe('PayStation base calculations', () => {
  it('calculates income, expenses and available budget', () => {
    const summary = getBudgetSummary(demoData.transactions);
    expect(summary.income).toBe(0);
    expect(summary.expenses).toBe(0);
    expect(summary.available).toBe(0);
    expect(summary.receivable).toBe(0);
    expect(summary.payable).toBe(0);
    expect(summary.openBalance).toBe(0);
  });

  it('adds a transaction to the local app data', () => {
    const tx: Transaction = {
      id: 'new-tx',
      type: 'expense',
      amount: 12,
      category: 'Freizeit',
      description: 'Test',
      date: new Date().toISOString()
    };

    const next = upsertTransaction(demoData, tx);
    expect(next.transactions[0]).toEqual(tx);
    expect(next.transactions).toHaveLength(demoData.transactions.length + 1);
  });

  it('updates an existing transaction', () => {
    const original: Transaction = {
      id: 'tx-existing',
      type: 'expense',
      amount: 12,
      category: 'Freizeit',
      description: 'Kino',
      date: new Date().toISOString()
    };
    const withTransaction = upsertTransaction(demoData, original);
    const updated = { ...original, amount: 18, category: 'Essen & Trinken', description: 'Pizza' };

    const next = upsertTransaction(withTransaction, updated);

    expect(next.transactions).toHaveLength(1);
    expect(next.transactions[0]).toEqual(updated);
  });

  it('creates an open amount from a transaction settlement', () => {
    const tx: Transaction = {
      id: 'tx-with-friend',
      type: 'expense',
      amount: 24,
      category: 'Essen',
      description: 'Lunch',
      date: '2026-07-02T09:00:00.000Z'
    };

    const next = upsertTransactionWithOpenAmount(demoData, tx, {
      friendId: demoData.friends[0].id,
      direction: 'receivable',
      amount: 12,
      reason: 'Lunch'
    });

    expect(next.transactions[0]).toEqual(tx);
    expect(next.openAmounts[0]).toMatchObject({
      friendId: demoData.friends[0].id,
      direction: 'receivable',
      amount: 12,
      reason: 'Lunch',
      status: 'open',
      sourceTransactionId: tx.id
    });
  });

  it('replaces the linked open amount when a transaction settlement changes', () => {
    const tx: Transaction = {
      id: 'tx-settlement-update',
      type: 'expense',
      amount: 30,
      category: 'Essen',
      description: 'Pizza',
      date: '2026-07-02T09:00:00.000Z'
    };
    const withOpenAmount = upsertTransactionWithOpenAmount(demoData, tx, {
      friendId: demoData.friends[0].id,
      direction: 'receivable',
      amount: 15,
      reason: 'Pizza'
    });

    const next = upsertTransactionWithOpenAmount(withOpenAmount, tx, {
      friendId: demoData.friends[1].id,
      direction: 'payable',
      amount: 8,
      reason: 'Getränke'
    });

    expect(next.openAmounts.filter(item => item.sourceTransactionId === tx.id)).toHaveLength(1);
    expect(next.openAmounts[0]).toMatchObject({
      friendId: demoData.friends[1].id,
      direction: 'payable',
      amount: 8,
      reason: 'Getränke'
    });
  });

  it('updates user profile data and normalizes email casing', () => {
    const next = updateUserProfile(demoData, {
      name: 'Gabriel Muster',
      email: 'Gabriel@PayStation.CH',
      phone: '+41 79 555 66 77'
    });

    expect(next.user.name).toBe('Gabriel Muster');
    expect(next.user.email).toBe('gabriel@paystation.ch');
    expect(next.user.phone).toBe('+41 79 555 66 77');
    expect(next.user.profileComplete).toBe(true);
    expect(next.transactions).toEqual(demoData.transactions);
  });

  it('adds a real friend with email and phone number', () => {
    const next = addFriend(demoData, {
      name: 'Mykyta',
      email: 'Mykyta@PayStation.CH',
      phone: '+41 79 888 99 00'
    });

    expect(next.friends[0]).toMatchObject({
      name: 'Mykyta',
      email: 'mykyta@paystation.ch',
      phone: '+41 79 888 99 00',
      status: 'accepted'
    });
    expect(next.friends).toHaveLength(demoData.friends.length + 1);
  });

  it('updates user preferences without overwriting other user data', () => {
    const next = updateUserPreferences(demoData, {
      locationSharingEnabled: true
    });

    expect(next.user.name).toBe(demoData.user.name);
    expect(next.user.preferences.locationSharingEnabled).toBe(true);
    expect(next.user.preferences.notificationsEnabled).toBe(demoData.user.preferences.notificationsEnabled);
  });

  it('deletes a transaction from the local app data', () => {
    const tx: Transaction = {
      id: 'tx-delete',
      type: 'expense',
      amount: 12,
      category: 'Freizeit',
      description: 'Test',
      date: new Date().toISOString()
    };
    const withTransaction = upsertTransaction(demoData, tx);

    const next = deleteTransaction(withTransaction, tx.id);

    expect(next.transactions).toHaveLength(0);
  });

  it('splits a bill evenly between participants', () => {
    expect(splitBill(42, 3)).toBe(14);
  });

  it('rounds split bills to two decimals', () => {
    expect(splitBill(10, 3)).toBe(3.33);
  });

  it('returns zero for invalid split inputs', () => {
    expect(splitBill(0, 3)).toBe(0);
    expect(splitBill(10, 0)).toBe(0);
  });

  it('creates a shared bill and receivable open amounts when the user paid', () => {
    const next = createSharedBill(demoData, {
      totalAmount: 30,
      description: 'Pizzaabend',
      payerId: demoData.user.id,
      participantIds: [demoData.user.id, demoData.friends[0].id, demoData.friends[1].id]
    });

    expect(next.sharedBills).toHaveLength(1);
    expect(next.sharedBills[0].amountPerPerson).toBe(10);
    expect(next.openAmounts).toHaveLength(2);
    expect(next.openAmounts.every(item => item.direction === 'receivable')).toBe(true);
    expect(next.openAmounts.every(item => item.reason === 'Pizzaabend')).toBe(true);
  });

  it('creates a payable open amount when a friend paid and the user participated', () => {
    const next = createSharedBill(demoData, {
      totalAmount: 20,
      description: 'Kino',
      payerId: demoData.friends[0].id,
      participantIds: [demoData.user.id, demoData.friends[0].id]
    });

    expect(next.sharedBills).toHaveLength(1);
    expect(next.sharedBills[0].amountPerPerson).toBe(10);
    expect(next.openAmounts).toHaveLength(1);
    expect(next.openAmounts[0].direction).toBe('payable');
    expect(next.openAmounts[0].friendId).toBe(demoData.friends[0].id);
  });

  it('includes open amounts in the budget summary', () => {
    const withOpenAmount = createSharedBill(demoData, {
      totalAmount: 20,
      description: 'Kino',
      payerId: demoData.friends[0].id,
      participantIds: [demoData.user.id, demoData.friends[0].id]
    });

    const summary = getBudgetSummary(withOpenAmount.transactions, withOpenAmount.openAmounts);

    expect(summary.receivable).toBe(0);
    expect(summary.payable).toBe(10);
    expect(summary.openBalance).toBe(-10);
    expect(summary.available).toBe(-10);
  });

  it('marks an open amount as paid', () => {
    const withOpenAmount = createSharedBill(demoData, {
      totalAmount: 20,
      description: 'Kino',
      payerId: demoData.friends[0].id,
      participantIds: [demoData.user.id, demoData.friends[0].id]
    });

    const next = markOpenAmountPaid(withOpenAmount, withOpenAmount.openAmounts[0].id);

    expect(next.openAmounts[0].status).toBe('paid');
    expect(next.openAmounts[0].paidAt).toBeDefined();
  });

  it('keeps open amounts unchanged when paid id is unknown', () => {
    const withOpenAmount = createSharedBill(demoData, {
      totalAmount: 20,
      description: 'Kino',
      payerId: demoData.friends[0].id,
      participantIds: [demoData.user.id, demoData.friends[0].id]
    });

    const next = markOpenAmountPaid(withOpenAmount, 'unknown-id');

    expect(next.openAmounts).toEqual(withOpenAmount.openAmounts);
  });

  it('calculates monthly totals only for the selected month', () => {
    const transactions: Transaction[] = [
      {
        id: 'tx-income-july',
        type: 'income',
        amount: 500,
        category: 'Lohn',
        description: 'Teilzeit',
        date: '2026-07-02T09:00:00.000Z'
      },
      {
        id: 'tx-expense-july',
        type: 'expense',
        amount: 120,
        category: 'Essen',
        description: 'Restaurant',
        date: '2026-07-03T09:00:00.000Z'
      },
      {
        id: 'tx-expense-june',
        type: 'expense',
        amount: 90,
        category: 'Transport',
        description: 'Zug',
        date: '2026-06-28T09:00:00.000Z'
      }
    ];

    const snapshot = getMonthlyBudgetSnapshot(transactions, new Date('2026-07-15T12:00:00.000Z'));

    expect(snapshot.income).toBe(500);
    expect(snapshot.expenses).toBe(120);
    expect(snapshot.balance).toBe(380);
    expect(snapshot.transactionCount).toBe(2);
    expect(snapshot.categoryCount).toBe(1);
  });

  it('groups current month expenses by category and sorts them descending', () => {
    const transactions: Transaction[] = [
      {
        id: 'tx-1',
        type: 'expense',
        amount: 80,
        category: 'Essen',
        description: 'Lunch',
        date: '2026-07-02T09:00:00.000Z'
      },
      {
        id: 'tx-2',
        type: 'expense',
        amount: 40,
        category: 'Transport',
        description: 'Bus',
        date: '2026-07-05T09:00:00.000Z'
      },
      {
        id: 'tx-3',
        type: 'expense',
        amount: 20,
        category: 'Essen',
        description: 'Snack',
        date: '2026-07-06T09:00:00.000Z'
      },
      {
        id: 'tx-4',
        type: 'income',
        amount: 200,
        category: 'Lohn',
        description: 'Job',
        date: '2026-07-01T09:00:00.000Z'
      },
      {
        id: 'tx-5',
        type: 'expense',
        amount: 100,
        category: 'Freizeit',
        description: 'Kino',
        date: '2026-06-29T09:00:00.000Z'
      }
    ];

    const progress = getCategoryExpenseProgress(transactions, new Date('2026-07-15T12:00:00.000Z'));

    expect(progress).toHaveLength(2);
    expect(progress[0]).toMatchObject({ label: 'Essen', amount: 100, transactionCount: 2 });
    expect(progress[1]).toMatchObject({ label: 'Transport', amount: 40, transactionCount: 1 });
    expect(progress[0].percentage).toBeCloseTo(100 / 140);
    expect(progress[1].percentage).toBeCloseTo(40 / 140);
  });

  it('builds a savings goal suggestion from budget data', () => {
    const summary = getBudgetSummary([
      {
        id: 'tx-income',
        type: 'income',
        amount: 1000,
        category: 'Lohn',
        description: 'Lohn',
        date: '2026-07-01T09:00:00.000Z'
      },
      {
        id: 'tx-expense',
        type: 'expense',
        amount: 400,
        category: 'Wohnen',
        description: 'Miete',
        date: '2026-07-02T09:00:00.000Z'
      }
    ]);

    const monthly = getMonthlyBudgetSnapshot([
      {
        id: 'tx-income',
        type: 'income',
        amount: 1000,
        category: 'Lohn',
        description: 'Lohn',
        date: '2026-07-01T09:00:00.000Z'
      },
      {
        id: 'tx-expense',
        type: 'expense',
        amount: 400,
        category: 'Wohnen',
        description: 'Miete',
        date: '2026-07-02T09:00:00.000Z'
      }
    ], new Date('2026-07-15T12:00:00.000Z'));

    const goal = getSuggestedSavingsGoal(summary, monthly);

    expect(goal.title).toBe('Notfallpuffer');
    expect(goal.targetAmount).toBe(500);
    expect(goal.savedAmount).toBe(600);
    expect(goal.remainingAmount).toBe(0);
    expect(goal.monthlyContribution).toBe(600);
    expect(goal.progress).toBe(1);
  });
});
