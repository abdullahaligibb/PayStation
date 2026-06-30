import { describe, expect, it } from 'vitest';
import { demoData } from '../src/data/demoData';
import { getBudgetSummary, upsertTransaction } from '../src/utils/calculations';
import { Transaction } from '../src/types';

describe('PayStation base calculations', () => {
  it('calculates income, expenses and available budget', () => {
    const summary = getBudgetSummary(demoData.transactions);
    expect(summary.income).toBe(50);
    expect(summary.expenses).toBe(24);
    expect(summary.available).toBe(26);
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
});
