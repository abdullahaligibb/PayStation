import { OpenAmount } from '../types';

export function sumReceivables(openAmounts: OpenAmount[]): number {
  return openAmounts
    .filter(item => item.direction === 'receivable')
    .reduce((total, item) => total + item.amount, 0);
}
