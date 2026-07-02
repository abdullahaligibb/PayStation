import { NavigationContainer } from '@react-navigation/native';
import { Session } from '@supabase/supabase-js';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import NavIcon from './src/components/NavIcon';
import { initialAppData } from './src/data/initialData';
import { appScreens } from './src/navigation/screens';
import AuthScreen from './src/screens/AuthScreen';
import BudgetScreen from './src/screens/BudgetScreen';
import FriendsScreen from './src/screens/FriendsScreen';
import HomeScreen from './src/screens/HomeScreen';
import OpenAmountsScreen from './src/screens/OpenAmountsScreen';
import PayMapScreen from './src/screens/PayMapScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import QRPayScreen from './src/screens/QRPayScreen';
import TransactionScreen from './src/screens/TransactionScreen';
import { loadAppData, saveAppData } from './src/services/storage';
import { supabase } from './src/services/supabase';
import { getRemoteProfile, updateRemoteLocation, updateRemoteMapConsent, uploadRemoteAvatar, upsertRemoteProfile } from './src/services/supabaseData';
import { colors } from './src/theme';
import { AppData, BudgetSummary, CaptureDraft, OpenAmount, ScreenKey, Transaction } from './src/types';
import { addFriend, getBudgetSummary, updateUserMapConsent, updateUserPreferences, updateUserProfile, upsertTransaction } from './src/utils/calculations';
import { chf } from './src/utils/format';

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [screen, setScreen] = useState<ScreenKey>('home');
  const [captureDraft, setCaptureDraft] = useState<CaptureDraft | null>(null);
  const { width, height } = useWindowDimensions();
  const isTabletLayout = width >= 900 && width > height;

  useEffect(() => {
    loadAppData().then(setData);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: authData }) => {
      setSession(authData.session);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (data) saveAppData(data);
  }, [data]);

  useEffect(() => {
    if (!session?.user.id) return;

    setData(currentData => {
      if (!currentData || currentData.user.id === session.user.id) {
        return currentData;
      }

      return {
        ...currentData,
        user: {
          ...initialAppData.user,
          id: session.user.id,
          email: session.user.email ?? '',
          preferences: currentData.user.preferences
        },
        friends: []
      };
    });

    getRemoteProfile(session.user.id).then(remoteProfile => {
      setData(currentData => currentData ? ({
        ...currentData,
        user: {
          ...currentData.user,
          id: session.user.id,
          name: remoteProfile?.name || currentData.user.name,
          email: remoteProfile?.email || session.user.email || currentData.user.email,
          phone: remoteProfile?.phone || currentData.user.phone,
          avatarUri: remoteProfile?.avatar_url ?? currentData.user.avatarUri,
          showOnMap: remoteProfile?.show_on_map ?? currentData.user.showOnMap,
          profileComplete: Boolean(remoteProfile?.name && remoteProfile?.email && remoteProfile?.phone)
        }
      }) : currentData);
    }).catch(() => undefined);
  }, [session?.user.id]);

  const summary = useMemo(() => (data ? getBudgetSummary(data.transactions, data.openAmounts) : null), [data]);

  if (!authReady || !data || !summary) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.loading}>
          <ActivityIndicator color={colors.navy} size="large" />
          <Text style={styles.loadingText}>PayStation wird geladen...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (!session) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.safe}>
          <StatusBar style="dark" />
          <AuthScreen />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const saveTransaction = (transaction: Transaction) => {
    setData(upsertTransaction(data, transaction));
    setCaptureDraft(null);
    setScreen('home');
  };

  const saveProfile = async (profile: { name: string; email: string; phone: string; avatarUri?: string; showOnMap?: boolean }) => {
    const remoteAvatarUrl = profile.avatarUri ? await uploadRemoteAvatar(session.user.id, profile.avatarUri) : undefined;
    const nextData = updateUserProfile({
      ...data,
      user: {
        ...data.user,
        id: session.user.id
      }
    }, { ...profile, avatarUri: remoteAvatarUrl });

    await upsertRemoteProfile({
      id: session.user.id,
      name: nextData.user.name,
      email: nextData.user.email,
      phone: nextData.user.phone,
      avatarUrl: nextData.user.avatarUri,
      showOnMap: nextData.user.showOnMap
    });
    setData(nextData);
  };

  const saveMapConsent = async (showOnMap: boolean) => {
    const nextData = updateUserMapConsent(data, showOnMap);
    setData(nextData);
    await updateRemoteMapConsent(session.user.id, showOnMap);

    if (!showOnMap) return;

    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return;

    const position = await Location.getCurrentPositionAsync({});
    await updateRemoteLocation(session.user.id, position.coords.latitude, position.coords.longitude);
  };

  const saveFriend = (friend: { name: string; email: string; phone: string }) => {
    const nextData = addFriend(data, friend);
    const added = nextData.friends !== data.friends;
    setData(nextData);
    return added;
  };

  const savePreferences = (preferences: Partial<AppData['user']['preferences']>) => {
    setData(updateUserPreferences(data, preferences));
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setData(currentData => currentData ? ({
      ...currentData,
      user: initialAppData.user,
      friends: []
    }) : currentData);
    setScreen('home');
  };

  const navigateTo = (nextScreen: ScreenKey) => {
    if (nextScreen !== 'capture') {
      setCaptureDraft(null);
    }
    setScreen(nextScreen);
  };

  const startCapture = (draft: CaptureDraft) => {
    setCaptureDraft(draft);
    setScreen('capture');
  };

  const cancelCapture = () => {
    setCaptureDraft(null);
    setScreen('home');
  };

  const visibleScreen = data.user.profileComplete ? screen : 'profile';

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <SafeAreaView style={styles.safe}>
          <StatusBar style="light" />
          {isTabletLayout ? (
            <View style={styles.tabletShell}>
              <Sidebar current={visibleScreen} data={data} onNavigate={navigateTo} />
              <ScrollView style={styles.main} contentContainerStyle={styles.tabletContent}>
                <ScreenContent
                  screen={visibleScreen}
                  data={data}
                  summary={summary}
                  captureDraft={captureDraft}
                  onNavigate={navigateTo}
                  onStartCapture={startCapture}
                  onCancelCapture={cancelCapture}
                  onSaveProfile={saveProfile}
                  onSaveMapConsent={saveMapConsent}
                  onSavePreferences={savePreferences}
                  onAddFriend={saveFriend}
                  onlineUserId={session.user.id}
                  onLogout={logout}
                  onSaveTransaction={saveTransaction}
                />
              </ScrollView>
              <QuickPanel data={data} summary={summary} onNavigate={navigateTo} />
            </View>
          ) : (
            <>
              <View style={styles.appBar}>
                <Text style={styles.brand}>PayStation</Text>
                <ProfileButton active={visibleScreen === 'profile'} avatarUri={data.user.avatarUri} onPress={() => navigateTo('profile')} />
              </View>
              <ScrollView style={styles.main} contentContainerStyle={styles.content}>
                <ScreenContent
                  screen={visibleScreen}
                  data={data}
                  summary={summary}
                  captureDraft={captureDraft}
                  onNavigate={navigateTo}
                  onStartCapture={startCapture}
                  onCancelCapture={cancelCapture}
                  onSaveProfile={saveProfile}
                  onSaveMapConsent={saveMapConsent}
                  onSavePreferences={savePreferences}
                  onAddFriend={saveFriend}
                  onlineUserId={session.user.id}
                  onLogout={logout}
                  onSaveTransaction={saveTransaction}
                />
              </ScrollView>
              <BottomTabs current={visibleScreen} onNavigate={navigateTo} />
            </>
          )}
        </SafeAreaView>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

function ScreenContent({
  screen,
  data,
  summary,
  captureDraft,
  onNavigate,
  onStartCapture,
  onCancelCapture,
  onSaveProfile,
  onSaveMapConsent,
  onSavePreferences,
  onAddFriend,
  onlineUserId,
  onLogout,
  onSaveTransaction
}: {
  screen: ScreenKey;
  data: AppData;
  summary: BudgetSummary;
  captureDraft: CaptureDraft | null;
  onNavigate: (screen: ScreenKey) => void;
  onStartCapture: (draft: CaptureDraft) => void;
  onCancelCapture: () => void;
  onSaveProfile: (profile: { name: string; email: string; phone: string; avatarUri?: string; showOnMap?: boolean }) => Promise<void>;
  onSaveMapConsent: (showOnMap: boolean) => void;
  onSavePreferences: (preferences: Partial<AppData['user']['preferences']>) => void;
  onAddFriend: (friend: { name: string; email: string; phone: string }) => boolean;
  onlineUserId: string;
  onLogout: () => void;
  onSaveTransaction: (transaction: Transaction) => void;
}) {
  if (screen === 'home') {
    return <HomeScreen data={data} summary={summary} navigate={onNavigate} startCapture={onStartCapture} />;
  }

  if (screen === 'budget') {
    return <BudgetScreen data={data} summary={summary} navigate={onNavigate} />;
  }

  if (screen === 'profile') {
    return <ProfileScreen user={data.user} data={data} summary={summary} onSave={onSaveProfile} onSaveMapConsent={onSaveMapConsent} onSavePreferences={onSavePreferences} onLogout={onLogout} />;
  }

  if (screen === 'friends') {
    return <FriendsScreen data={data} onlineUserId={onlineUserId} onAddFriend={onAddFriend} />;
  }

  if (screen === 'paymap') {
    return <PayMapScreen onlineUserId={onlineUserId} />;
  }

  if (screen === 'open') {
    return <OpenAmountsScreen openAmounts={data.openAmounts} friends={data.friends} />;
  }

  if (screen === 'qr') {
    return <QRPayScreen openAmounts={data.openAmounts} friends={data.friends} />;
  }

  return <TransactionScreen initialDraft={captureDraft ?? undefined} onSave={onSaveTransaction} onCancel={onCancelCapture} />;
}

function Sidebar({ current, data, onNavigate }: { current: ScreenKey; data: AppData; onNavigate: (screen: ScreenKey) => void }) {
  return (
    <View style={styles.sidebar}>
      <Text style={styles.sidebarBrand}>PayStation</Text>
      <View style={styles.sidebarHeaderRow}>
        <Text style={styles.sidebarSubline}>Budget & Split</Text>
        <ProfileButton active={current === 'profile'} avatarUri={data.user.avatarUri} onPress={() => onNavigate('profile')} compact />
      </View>
      <View style={styles.sidebarNav}>
        {appScreens.map(item => (
          <TouchableOpacity key={item.key} style={[styles.sideItem, current === item.key && styles.activeSideItem]} onPress={() => onNavigate(item.key)}>
            <NavIcon screen={item.key} color={current === item.key ? 'white' : '#DDEAF2'} size={18} />
            <Text style={[styles.sideText, current === item.key && styles.activeSideText]} numberOfLines={1}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function BottomTabs({ current, onNavigate }: { current: ScreenKey; onNavigate: (screen: ScreenKey) => void }) {
  return (
    <View style={styles.tabs}>
      {appScreens.map(item => (
        <TouchableOpacity key={item.key} style={[styles.tab, current === item.key && styles.activeTab]} onPress={() => onNavigate(item.key)}>
          <NavIcon screen={item.key} color={current === item.key ? 'white' : colors.muted} size={18} />
          <Text style={[styles.tabText, current === item.key && styles.activeTabText]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function ProfileButton({ active, avatarUri, onPress, compact = false }: { active: boolean; avatarUri?: string; onPress: () => void; compact?: boolean }) {
  return (
    <TouchableOpacity style={[styles.profileButton, compact && styles.compactProfileButton, active && styles.activeProfileButton]} onPress={onPress}>
      {avatarUri ? <Image source={{ uri: avatarUri }} style={styles.profileImage} /> : <NavIcon screen="profile" color={active ? 'white' : colors.navy} size={compact ? 17 : 20} />}
    </TouchableOpacity>
  );
}

function QuickPanel({ data, summary, onNavigate }: { data: AppData; summary: BudgetSummary; onNavigate: (screen: ScreenKey) => void }) {
  const openAmounts = data.openAmounts.filter(item => item.status === 'open').slice(0, 3);

  return (
    <View style={styles.quickPanel}>
      <Text style={styles.quickTitle}>Schnellzugriff</Text>
      <TouchableOpacity style={styles.quickButton} onPress={() => onNavigate('capture')}>
        <Text style={styles.quickButtonText}>Transaktion erfassen</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.quickButtonSecondary} onPress={() => onNavigate('open')}>
        <Text style={styles.quickButtonSecondaryText}>Offene Beträge</Text>
      </TouchableOpacity>
      <View style={styles.quickSummary}>
        <Text style={styles.quickLabel}>Du bekommst</Text>
        <Text style={styles.quickPositive}>{chf(summary.receivable)}</Text>
        <Text style={styles.quickLabel}>Du schuldest</Text>
        <Text style={styles.quickNegative}>{chf(summary.payable)}</Text>
      </View>
      <Text style={styles.quickTitle}>Aktuell offen</Text>
      {openAmounts.length ? openAmounts.map(item => <QuickOpenAmount key={item.id} item={item} data={data} />) : <Text style={styles.quickEmpty}>Keine offenen Beträge.</Text>}
    </View>
  );
}

function QuickOpenAmount({ item, data }: { item: OpenAmount; data: AppData }) {
  const friend = data.friends.find(person => person.id === item.friendId);
  const amountStyle = item.direction === 'receivable' ? styles.quickPositiveSmall : styles.quickNegativeSmall;

  return (
    <View style={styles.quickOpenItem}>
      <Text style={styles.quickOpenName}>{friend?.name ?? 'Unbekannt'}</Text>
      <Text style={styles.quickOpenReason}>{item.reason}</Text>
      <Text style={amountStyle}>{item.direction === 'receivable' ? '+' : '-'} {chf(item.amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.navy },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  loadingText: { color: colors.navy, marginTop: 12, fontWeight: '700' },
  tabletShell: { flex: 1, flexDirection: 'row', backgroundColor: colors.background },
  sidebar: { width: 220, backgroundColor: colors.navy, padding: 20 },
  sidebarBrand: { color: 'white', fontSize: 24, fontWeight: '900' },
  sidebarHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, marginBottom: 24 },
  sidebarSubline: { color: '#BFD4E3', fontWeight: '700' },
  sidebarNav: { gap: 8 },
  sideItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13, paddingHorizontal: 14, borderRadius: 8 },
  activeSideItem: { backgroundColor: colors.teal },
  sideText: { color: '#DDEAF2', fontWeight: '800' },
  activeSideText: { color: 'white' },
  appBar: { backgroundColor: colors.navy, paddingHorizontal: 18, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: 'white', fontSize: 24, fontWeight: '900' },
  profileButton: { width: 42, height: 42, borderRadius: 999, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  profileImage: { width: '100%', height: '100%' },
  compactProfileButton: { width: 34, height: 34 },
  activeProfileButton: { backgroundColor: colors.teal },
  main: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 96, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  tabletContent: { padding: 24, gap: 16, maxWidth: 840, width: '100%', alignSelf: 'center' },
  quickPanel: { width: 280, backgroundColor: 'white', borderLeftWidth: 1, borderLeftColor: colors.border, padding: 18, gap: 12 },
  quickTitle: { color: colors.navy, fontSize: 17, fontWeight: '900', marginTop: 4 },
  quickButton: { backgroundColor: colors.navy, borderRadius: 8, padding: 13, alignItems: 'center' },
  quickButtonText: { color: 'white', fontWeight: '900' },
  quickButtonSecondary: { backgroundColor: '#E8F5F8', borderRadius: 8, padding: 13, alignItems: 'center', borderWidth: 1, borderColor: '#C7E7EF' },
  quickButtonSecondaryText: { color: colors.navy, fontWeight: '900' },
  quickSummary: { backgroundColor: colors.background, borderRadius: 8, padding: 14, gap: 4 },
  quickLabel: { color: colors.muted, fontWeight: '700' },
  quickPositive: { color: colors.green, fontSize: 21, fontWeight: '900' },
  quickNegative: { color: colors.orange, fontSize: 21, fontWeight: '900' },
  quickEmpty: { color: colors.muted, fontWeight: '700' },
  quickOpenItem: { borderBottomWidth: 1, borderBottomColor: '#EDF2F6', paddingBottom: 10, gap: 2 },
  quickOpenName: { color: colors.text, fontWeight: '900' },
  quickOpenReason: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  quickPositiveSmall: { color: colors.green, fontWeight: '900' },
  quickNegativeSmall: { color: colors.orange, fontWeight: '900' },
  tabs: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 18, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: colors.border },
  tab: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, paddingHorizontal: 4, borderRadius: 8, backgroundColor: colors.cardMuted },
  activeTab: { backgroundColor: colors.navy },
  tabText: { color: colors.muted, fontWeight: '900', fontSize: 12, textAlign: 'center' },
  activeTabText: { color: 'white' }
});
