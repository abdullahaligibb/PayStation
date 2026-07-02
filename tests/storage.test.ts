import { describe, expect, it, vi } from 'vitest';
import { demoData } from '../src/data/demoData';
import { loadAppData, saveAppData } from '../src/services/storage';
import { AppData } from '../src/types';

const memoryStorage = new Map<string, string>();

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn((key: string) => Promise.resolve(memoryStorage.get(key) ?? null)),
    setItem: vi.fn((key: string, value: string) => {
      memoryStorage.set(key, value);
      return Promise.resolve();
    })
  }
}));

describe('PayStation storage', () => {
  it('persists local financial data', async () => {
    const dataWithFinancialEntries: AppData = {
      ...demoData,
      transactions: [{
        id: 'tx-local',
        type: 'income',
        amount: 100,
        category: 'Lohn',
        description: 'Test',
        date: new Date().toISOString()
      }],
      sharedBills: [{
        id: 'bill-local',
        totalAmount: 30,
        description: 'Pizza',
        payerId: demoData.user.id,
        participantIds: [demoData.user.id, demoData.friends[0].id],
        amountPerPerson: 15,
        date: new Date().toISOString()
      }],
      openAmounts: [{
        id: 'open-local',
        friendId: demoData.friends[0].id,
        direction: 'receivable',
        amount: 15,
        reason: 'Pizza',
        status: 'open',
        createdAt: new Date().toISOString()
      }]
    };

    await saveAppData(dataWithFinancialEntries);
    const loaded = await loadAppData();

    expect(loaded.transactions).toEqual(dataWithFinancialEntries.transactions);
    expect(loaded.sharedBills).toEqual(dataWithFinancialEntries.sharedBills);
    expect(loaded.openAmounts).toEqual(dataWithFinancialEntries.openAmounts);
    expect(loaded.user.email).toBe(demoData.user.email);
  });
});
