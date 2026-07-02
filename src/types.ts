export type TransactionType = 'income' | 'expense';
export type ScreenKey = 'home' | 'budget' | 'profile' | 'capture' | 'friends' | 'paymap' | 'qr';

export interface CaptureDraft {
  type: TransactionType;
  category?: string;
  description?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUri?: string;
  profileComplete: boolean;
  showOnMap: boolean;
  preferences: UserPreferences;
}

export interface UserPreferences {
  locationSharingEnabled: boolean;
  notificationsEnabled: boolean;
  payMapRadarEnabled: boolean;
}

export interface Friend {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUri?: string;
  status: 'accepted' | 'pending';
  createdAt: string;
}

export interface SharedBill {
  id: string;
  totalAmount: number;
  description: string;
  payerId: string;
  participantIds: string[];
  amountPerPerson: number;
  date: string;
}

export interface OpenAmount {
  id: string;
  friendId: string;
  direction: 'receivable' | 'payable';
  amount: number;
  reason: string;
  status: 'open' | 'paid';
  createdAt: string;
  paidAt?: string;
  sourceTransactionId?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface AppData {
  user: User;
  friends: Friend[];
  transactions: Transaction[];
  sharedBills: SharedBill[];
  openAmounts: OpenAmount[];
}

export interface BudgetSummary {
  income: number;
  expenses: number;
  available: number;
  receivable: number;
  payable: number;
  openBalance: number;
}

export interface MonthlyBudgetSnapshot {
  income: number;
  expenses: number;
  balance: number;
  transactionCount: number;
  categoryCount: number;
}

export interface CategoryProgressItem {
  label: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

export interface SavingsGoalCardData {
  title: string;
  targetAmount: number;
  savedAmount: number;
  remainingAmount: number;
  monthlyContribution: number;
  progress: number;
}
