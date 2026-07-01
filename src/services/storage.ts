import AsyncStorage from '@react-native-async-storage/async-storage';
import { demoData } from '../data/demoData';
import { AppData } from '../types';

const STORAGE_KEY = 'paystation-app-data-v2';

export async function loadAppData(): Promise<AppData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    await saveAppData(demoData);
    return demoData;
  }
  try {
    return normalizeAppData(JSON.parse(raw) as Partial<AppData>);
  } catch {
    await saveAppData(demoData);
    return demoData;
  }
}

export async function saveAppData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export async function resetDemoData(): Promise<AppData> {
  await saveAppData(demoData);
  return demoData;
}

function normalizeAppData(data: Partial<AppData>): AppData {
  return {
    user: {
      ...demoData.user,
      ...data.user,
      preferences: {
        ...demoData.user.preferences,
        ...data.user?.preferences
      }
    },
    friends: data.friends ?? demoData.friends,
    transactions: data.transactions ?? [],
    sharedBills: data.sharedBills ?? [],
    openAmounts: data.openAmounts ?? []
  };
}
