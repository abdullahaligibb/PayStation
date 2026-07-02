import AsyncStorage from '@react-native-async-storage/async-storage';
import { initialAppData } from '../data/initialData';
import { AppData } from '../types';

const STORAGE_KEY = 'paystation-app-data-v2';
const DEMO_FRIEND_IDS = new Set(['friend-luca', 'friend-mia', 'friend-sophie', 'friend-noah']);

export async function loadAppData(): Promise<AppData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    await saveAppData(initialAppData);
    return initialAppData;
  }
  try {
    return normalizeAppData(JSON.parse(raw) as Partial<AppData>);
  } catch {
    await saveAppData(initialAppData);
    return initialAppData;
  }
}

export async function saveAppData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(withoutLocalFinancialData(data)));
}

export async function resetDemoData(): Promise<AppData> {
  await saveAppData(initialAppData);
  return initialAppData;
}

function normalizeAppData(data: Partial<AppData>): AppData {
  const isOldDemoUser = data.user?.id === 'user-demo' || data.user?.email === 'demo@paystation.local';
  const user = isOldDemoUser ? initialAppData.user : data.user;

  return {
    user: {
      ...initialAppData.user,
      ...user,
      preferences: {
        ...initialAppData.user.preferences,
        ...user?.preferences
      },
      showOnMap: user?.showOnMap ?? false,
      profileComplete: Boolean(user?.name && user?.email && user?.phone)
    },
    friends: (data.friends ?? [])
      .filter(friend => !DEMO_FRIEND_IDS.has(friend.id))
      .map(friend => ({
        ...friend,
        email: friend.email ?? '',
        phone: friend.phone ?? '',
        status: friend.status ?? 'accepted',
        createdAt: friend.createdAt ?? new Date().toISOString()
      })),
    transactions: [],
    sharedBills: [],
    openAmounts: []
  };
}

function withoutLocalFinancialData(data: AppData): AppData {
  return {
    ...data,
    transactions: [],
    sharedBills: [],
    openAmounts: []
  };
}
