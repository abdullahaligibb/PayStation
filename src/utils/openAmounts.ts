import { OpenAmount } from '../types';

export function sumReceivables(openAmounts: OpenAmount[]): number {
  return openAmounts
    .filter(item => item.direction === 'receivable')
    .reduce((total, item) => total + item.amount, 0);
}

export function sumPayables(openAmounts: OpenAmount[]): number {
  return openAmounts
    .filter(item => item.direction === 'payable')
    .reduce((total, item) => total + item.amount, 0);
}

export function getOpenBalance(openAmounts: OpenAmount[]): number {
  return sumReceivables(openAmounts) - sumPayables(openAmounts);
}
