import { AppData } from '../types';

export const demoData: AppData = {
  user: {
    id: 'user-test',
    name: 'Abdullah Ali',
    email: 'abdullah@paystation.ch',
    phone: '+41 79 123 45 67',
    profileComplete: true,
    showOnMap: false,
    preferences: {
      locationSharingEnabled: false,
      notificationsEnabled: true,
      payMapRadarEnabled: true
    }
  },
  friends: [
    { id: 'friend-luca', name: 'Luca', email: 'luca@paystation.ch', phone: '+41 79 111 22 33', status: 'accepted', createdAt: '2026-07-01T08:00:00.000Z' },
    { id: 'friend-mia', name: 'Mia', email: 'mia@paystation.ch', phone: '+41 79 222 33 44', status: 'accepted', createdAt: '2026-07-01T08:00:00.000Z' },
    { id: 'friend-sophie', name: 'Sophie', email: 'sophie@paystation.ch', phone: '+41 79 333 44 55', status: 'accepted', createdAt: '2026-07-01T08:00:00.000Z' },
    { id: 'friend-noah', name: 'Noah', email: 'noah@paystation.ch', phone: '+41 79 444 55 66', status: 'accepted', createdAt: '2026-07-01T08:00:00.000Z' }
  ],
  transactions: [],
  sharedBills: [],
  openAmounts: []
};
