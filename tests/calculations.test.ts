import { describe, expect, it } from 'vitest';
import { demoData } from '../src/data/demoData';
import { createSharedBill, getBudgetSummary, splitBill, upsertTransaction } from '../src/utils/calculations';
import { Transaction } from '../src/types';

describe('PayStation base calculations', () => {
  it('calculates income, expenses and available budget', () => {
    const summary = getBudgetSummary(demoData.transactions);
    expect(summary.income).toBe(0);
    expect(summary.expenses).toBe(0);
    expect(summary.available).toBe(0);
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
});
