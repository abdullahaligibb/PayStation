import { AppData } from '../types';

export const initialAppData: AppData = {
  user: {
    id: 'user-local',
    name: '',
    email: '',
    phone: '',
    profileComplete: false,
    showOnMap: false,
    preferences: {
      locationSharingEnabled: false,
      notificationsEnabled: true,
      payMapRadarEnabled: true
    }
  },
  friends: [],
  transactions: [],
  sharedBills: [],
  openAmounts: []
};
