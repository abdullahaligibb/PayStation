import { describe, expect, it } from 'vitest';
import type { OpenAmount } from '../src/types';
import { getOpenBalance, sumPayables, sumReceivables } from '../src/utils/openAmounts';

const openAmounts: OpenAmount[] = [
  {
    id: 'open-lunch',
    friendId: 'friend-abdullah',
    direction: 'receivable',
    amount: 18.5,
    reason: 'Mittagessen',
    status: 'open',
    createdAt: '2026-07-03T10:00:00.000Z'
  },
  {
    id: 'open-cinema',
    friendId: 'friend-gabriel',
    direction: 'payable',
    amount: 12,
    reason: 'Kino',
    status: 'open',
    createdAt: '2026-07-03T11:00:00.000Z'
  },
  {
    id: 'open-coffee',
    friendId: 'friend-abdullah',
    direction: 'receivable',
    amount: 4.5,
    reason: 'Kaffee',
    status: 'open',
    createdAt: '2026-07-03T12:00:00.000Z'
  }
];

describe('Open amounts feature', () => {
  it('calculates receivables, payables and the resulting balance', () => {
    expect(sumReceivables(openAmounts)).toBe(23);
    expect(sumPayables(openAmounts)).toBe(12);
    expect(getOpenBalance(openAmounts)).toBe(11);
  });

  it('returns zero totals when no open amounts exist', () => {
    expect(sumReceivables([])).toBe(0);
    expect(sumPayables([])).toBe(0);
    expect(getOpenBalance([])).toBe(0);
  });

  it('keeps the open amounts summary stable', () => {
    expect({
      receivable: sumReceivables(openAmounts),
      payable: sumPayables(openAmounts),
      balance: getOpenBalance(openAmounts),
      entries: openAmounts.map(item => ({
        friendId: item.friendId,
        direction: item.direction,
        amount: item.amount,
        reason: item.reason
      }))
    }).toMatchSnapshot();
  });
});
