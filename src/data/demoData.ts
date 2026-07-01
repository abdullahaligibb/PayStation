import { AppData } from '../types';

export const demoData: AppData = {
  user: {
    id: 'user-demo',
    name: 'Demo User',
    email: 'demo@paystation.local',
    preferences: {
      locationSharingEnabled: false,
      notificationsEnabled: true
    }
  },
  friends: [
    { id: 'friend-luca', name: 'Luca' },
    { id: 'friend-mia', name: 'Mia' },
    { id: 'friend-sophie', name: 'Sophie' },
    { id: 'friend-noah', name: 'Noah' }
  ],
  transactions: [],
  sharedBills: [],
  openAmounts: []
};
