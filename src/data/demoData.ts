import { AppData } from '../types';

export const demoData: AppData = {
  user: {
    id: 'user-demo',
    name: 'Demo User',
    email: 'demo@paystation.local'
  },
  transactions: [
    { id: 'tx-1', type: 'expense', amount: 24, category: 'Essen & Trinken', description: 'Pizza mit Freunden', date: new Date().toISOString() },
    { id: 'tx-2', type: 'income', amount: 50, category: 'Einnahme', description: 'Taschengeld', date: new Date().toISOString() }
  ]
};
