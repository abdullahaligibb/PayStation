import { NavigationContainer } from '@react-navigation/native';
import { Session } from '@supabase/supabase-js';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AppCard from './src/components/AppCard';
import NavIcon from './src/components/NavIcon';
import { initialAppData } from './src/data/initialData';
import { appScreens } from './src/navigation/screens';
import AuthScreen from './src/screens/AuthScreen';
import BudgetScreen from './src/screens/BudgetScreen';
import FriendsScreen from './src/screens/FriendsScreen';
import HomeScreen from './src/screens/HomeScreen';
import PayMapScreen from './src/screens/PayMapScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import QRPayScreen from './src/screens/QRPayScreen';
import TransactionScreen from './src/screens/TransactionScreen';
import { loadAppData, saveAppData } from './src/services/storage';
import { supabase } from './src/services/supabase';
import { getRemoteProfile, updateRemoteLocation, updateRemoteMapConsent, uploadRemoteAvatar, upsertRemoteProfile } from './src/services/supabaseData';
import { colors, gradients, radii } from './src/theme';
import { AppData, BudgetSummary, CaptureDraft, OpenAmount, ScreenKey, Transaction } from './src/types';
import { addFriend, getBudgetSummary, markOpenAmountPaid, TransactionOpenAmountPayload, updateUserMapConsent, updateUserPreferences, updateUserProfile, upsertTransactionWithOpenAmount } from './src/utils/calculations';
import { chf } from './src/utils/format';
import { buildRadarFriends } from './src/utils/radar';

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  // Zentraler Screen-State: Sidebar und BottomTabs setzen nur diesen Wert.
  const [screen, setScreen] = useState<ScreenKey>('home');
  const [captureDraft, setCaptureDraft] = useState<CaptureDraft | null>(null);
  const { width, height } = useWindowDimensions();
  const isTabletLayout = width >= 980 && width > height;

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

  const saveTransaction = (transaction: Transaction, openAmount?: TransactionOpenAmountPayload) => {
    // Speichert die Transaktion und erstellt optional den offenen Betrag.
    setData(upsertTransactionWithOpenAmount(data, transaction, openAmount));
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
    // PayMap-Freigabe wird lokal und remote gespeichert.
    const nextData = updateUserMapConsent(data, showOnMap);
    setData(nextData);
    await updateRemoteMapConsent(session.user.id, showOnMap);

    if (!showOnMap) return;

    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return;

    const position = await Location.getCurrentPositionAsync({});
    await updateRemoteLocation(session.user.id, position.coords.latitude, position.coords.longitude);
  };

  const saveFriend = (friend: { name: string; email: string; phone: string; avatarUri?: string }) => {
    setData(currentData => currentData ? addFriend(currentData, friend) : currentData);
    return true;
  };

  const markAmountPaid = (openAmountId: string) => {
    setData(markOpenAmountPaid(data, openAmountId));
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
        <SafeAreaView style={styles.appSafe}>
          <StatusBar style="light" backgroundColor={colors.navyDeep} />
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
                  onMarkOpenAmountPaid={markAmountPaid}
                  onlineUserId={session.user.id}
                  onLogout={logout}
                  onSaveTransaction={saveTransaction}
                />
              </ScrollView>
              <QuickPanel data={data} summary={summary} onNavigate={navigateTo} />
            </View>
          ) : (
            <>
              <LinearGradient colors={gradients.brand} style={styles.appBar}>
                <View>
                  <Text style={styles.brand}>PayStation</Text>
                  <Text style={styles.brandSubline}>Budget & Split</Text>
                </View>
                <ProfileButton active={visibleScreen === 'profile'} avatarUri={data.user.avatarUri} onPress={() => navigateTo('profile')} />
              </LinearGradient>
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
                  onMarkOpenAmountPaid={markAmountPaid}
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
  onMarkOpenAmountPaid,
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
  onAddFriend: (friend: { name: string; email: string; phone: string; avatarUri?: string }) => boolean;
  onMarkOpenAmountPaid: (id: string) => void;
  onlineUserId: string;
  onLogout: () => void;
  onSaveTransaction: (transaction: Transaction, openAmount?: TransactionOpenAmountPayload) => void;
}) {
  // Hier wird aus dem Screen-Key der passende Screen gerendert.
  if (screen === 'home') {
    return <HomeScreen data={data} summary={summary} navigate={onNavigate} startCapture={onStartCapture} />;
  }

  if (screen === 'budget') {
    return <BudgetScreen data={data} summary={summary} navigate={onNavigate} onMarkOpenAmountPaid={onMarkOpenAmountPaid} />;
  }

  if (screen === 'profile') {
    return <ProfileScreen user={data.user} data={data} summary={summary} onSave={onSaveProfile} onSaveMapConsent={onSaveMapConsent} onLogout={onLogout} />;
  }

  if (screen === 'friends') {
    return <FriendsScreen data={data} onlineUserId={onlineUserId} onAddFriend={onAddFriend} />;
  }

  if (screen === 'paymap') {
    return (
      <PayMapScreen
        onlineUserId={onlineUserId}
        localFriends={data.friends}
        openAmounts={data.openAmounts}
        radarActive={data.user.preferences.payMapRadarEnabled}
        onRadarActiveChange={nextValue => onSavePreferences({ payMapRadarEnabled: nextValue })}
      />
    );
  }

  if (screen === 'qr') {
    return <QRPayScreen openAmounts={data.openAmounts} friends={data.friends} userPhone={data.user.phone} />;
  }

  return <TransactionScreen friends={data.friends} initialDraft={captureDraft ?? undefined} onSave={onSaveTransaction} onCancel={onCancelCapture} />;
}

function Sidebar({ current, data, onNavigate }: { current: ScreenKey; data: AppData; onNavigate: (screen: ScreenKey) => void }) {
  return (
    <View style={styles.sidebar}>
      <View style={styles.sidebarHeader}>
        <LinearGradient colors={gradients.hero} style={styles.logoBadge}>
          <Text style={styles.logoBadgeText}>PS</Text>
        </LinearGradient>
        <View style={styles.logoCopy}>
          <Text style={styles.sidebarBrand}>PayStation</Text>
          <Text style={styles.sidebarSubline}>Budget & Split</Text>
        </View>
      </View>
      <View style={styles.sidebarNav}>
        {appScreens.map(item => (
          <TouchableOpacity key={item.key} style={[styles.sideItem, current === item.key && styles.activeSideItem]} onPress={() => onNavigate(item.key)}>
            <NavIcon screen={item.key} color={current === item.key ? colors.white : '#DDEAF2'} size={18} />
            <Text style={[styles.sideText, current === item.key && styles.activeSideText]} numberOfLines={1}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={[styles.sideItem, current === 'friends' && styles.activeSideItem]} onPress={() => onNavigate('friends')}>
        <NavIcon screen="friends" color={current === 'friends' ? colors.white : '#DDEAF2'} size={18} />
        <Text style={[styles.sideText, current === 'friends' && styles.activeSideText]} numberOfLines={1}>Freunde</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.sidebarFooter} onPress={() => onNavigate('profile')}>
        <View style={styles.footerAvatar}>
          {data.user.avatarUri ? (
            <Image source={{ uri: data.user.avatarUri }} style={styles.footerAvatarImage} />
          ) : (
            <Text style={styles.footerAvatarText}>{(data.user.name || 'P').charAt(0).toUpperCase()}</Text>
          )}
        </View>
        <View style={styles.footerCopy}>
          <Text style={styles.footerName} numberOfLines={1}>{data.user.name || 'Profil anlegen'}</Text>
          <Text style={styles.footerMeta}>{data.user.profileComplete ? 'Profil aktiv' : 'Profil unvollständig'}</Text>
        </View>
      </TouchableOpacity>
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

function ProfileButton({ active, avatarUri, onPress }: { active: boolean; avatarUri?: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.profileButton, active && styles.activeProfileButton]} onPress={onPress}>
      {avatarUri ? <Image source={{ uri: avatarUri }} style={styles.profileImage} /> : <NavIcon screen="profile" color={active ? 'white' : colors.navy} size={20} />}
    </TouchableOpacity>
  );
}

function QuickPanel({ data, summary, onNavigate }: { data: AppData; summary: BudgetSummary; onNavigate: (screen: ScreenKey) => void }) {
  const openAmounts = data.openAmounts.filter(item => item.status === 'open').slice(0, 3);
  const radarFriends = buildRadarFriends(data.friends, data.openAmounts).slice(0, 3);

  return (
    <View style={styles.quickPanel}>
      <LinearGradient colors={gradients.hero} style={styles.quickHeader}>
        <Text style={styles.quickEyebrow}>Quick Access</Text>
        <Text style={styles.quickHeadline}>Schnellzugriff</Text>
      </LinearGradient>
      <TouchableOpacity style={styles.radarPreviewCard} onPress={() => onNavigate('paymap')}>
        <MiniRadarMap radarFriends={radarFriends} />
        <View style={styles.quickPreviewFooter}>
          <Text style={styles.quickPreviewTitle}>PayMap Radar</Text>
          <Text style={styles.quickPreviewLink}>Öffnen</Text>
        </View>
      </TouchableOpacity>
      <View style={styles.quickFeatureGrid}>
        <QuickFeatureTile label="Freunde" onPress={() => onNavigate('friends')} />
        <QuickFeatureTile label="QR-Pay" onPress={() => onNavigate('qr')} />
      </View>
      <AppCard style={styles.quickSummaryCard}>
        <Text style={styles.quickSummaryTitle}>Offene Beträge</Text>
        <View style={styles.quickBalanceRow}>
          <View style={[styles.quickBalanceChip, styles.quickBalancePositive]}>
            <Text style={styles.quickBalanceLabel}>Du bekommst</Text>
            <Text style={styles.quickBalancePositiveText}>+ {chf(summary.receivable)}</Text>
          </View>
          <View style={[styles.quickBalanceChip, styles.quickBalanceNegative]}>
            <Text style={styles.quickBalanceLabel}>Du schuldest</Text>
            <Text style={styles.quickBalanceNegativeText}>- {chf(summary.payable)}</Text>
          </View>
        </View>
        <View style={styles.quickOpenList}>
          {openAmounts.length ? openAmounts.map(item => <QuickOpenAmount key={item.id} item={item} data={data} />) : <Text style={styles.quickEmpty}>Keine offenen Beträge.</Text>}
        </View>
      </AppCard>
    </View>
  );
}

function QuickFeatureTile({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.quickFeatureTile} onPress={onPress}>
      <Text style={styles.quickFeatureTileText}>{label}</Text>
    </TouchableOpacity>
  );
}

function MiniRadarMap({ radarFriends }: { radarFriends: ReturnType<typeof buildRadarFriends> }) {
  return (
    <View style={styles.miniRadar}>
      <View style={styles.miniRingOuter}>
        <View style={styles.miniRingInner}>
          <View style={styles.miniUserDot} />
        </View>
      </View>
      {radarFriends.map((item, index) => (
        <View
          key={item.friend.id}
          style={[
            styles.miniDot,
            item.direction === 'receivable' ? styles.miniDotPositive : item.direction === 'payable' ? styles.miniDotNegative : styles.miniDotNeutral,
            miniDotPositions[index] ?? miniDotPositions[0]
          ]}
        />
      ))}
    </View>
  );
}

function QuickOpenAmount({ item, data }: { item: OpenAmount; data: AppData }) {
  const friend = data.friends.find(person => person.id === item.friendId);
  const amountStyle = item.direction === 'receivable' ? styles.quickPositiveSmall : styles.quickNegativeSmall;

  return (
    <View style={styles.quickOpenItem}>
      <View style={styles.quickOpenAvatar}>
        <Text style={styles.quickOpenAvatarText}>{(friend?.name ?? 'U').charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.quickOpenTexts}>
        <Text style={styles.quickOpenName}>{friend?.name ?? 'Unbekannt'}</Text>
        <Text style={styles.quickOpenReason}>{item.reason}</Text>
      </View>
      <Text style={amountStyle}>{item.direction === 'receivable' ? '+' : '-'} {chf(item.amount)}</Text>
    </View>
  );
}

const miniDotPositions = [
  { top: 28, left: 90 },
  { top: 82, left: 48 },
  { top: 66, left: 118 }
];

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  appSafe: { flex: 1, backgroundColor: colors.navyDeep },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  loadingText: { color: colors.navy, marginTop: 12, fontWeight: '700' },
  tabletShell: { flex: 1, flexDirection: 'row', backgroundColor: colors.background },
  sidebar: { width: 196, backgroundColor: colors.navyDeep, paddingHorizontal: 14, paddingVertical: 18, gap: 14 },
  sidebarHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  logoBadge: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  logoBadgeText: { color: colors.white, fontWeight: '900' },
  logoCopy: { flex: 1 },
  sidebarBrand: { color: 'white', fontSize: 18, fontWeight: '900' },
  sidebarSubline: { color: '#BFD4E3', fontSize: 12, fontWeight: '700' },
  sidebarNav: { gap: 8, marginTop: 8 },
  sideItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13, paddingHorizontal: 14, borderRadius: radii.md },
  activeSideItem: { backgroundColor: '#5AABC2' },
  sideText: { color: '#DDEAF2', fontWeight: '800' },
  activeSideText: { color: 'white' },
  sidebarFooter: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)'
  },
  footerAvatar: { width: 30, height: 30, borderRadius: radii.pill, backgroundColor: '#3D5A84', alignItems: 'center', justifyContent: 'center' },
  footerAvatarImage: { width: '100%', height: '100%' },
  footerAvatarText: { color: colors.white, fontWeight: '900', fontSize: 12 },
  footerCopy: { flex: 1 },
  footerName: { color: colors.white, fontWeight: '800' },
  footerMeta: { color: '#9FB5C7', fontSize: 11 },
  appBar: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  brand: { color: 'white', fontSize: 24, fontWeight: '900' },
  brandSubline: { color: '#D8EEF4', fontSize: 12, fontWeight: '700' },
  profileButton: { width: 44, height: 44, borderRadius: 999, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  profileImage: { width: '100%', height: '100%' },
  activeProfileButton: { backgroundColor: colors.teal },
  main: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 96, gap: 16, maxWidth: 760, width: '100%', alignSelf: 'center' },
  tabletContent: { padding: 24, gap: 18, maxWidth: 860, width: '100%', alignSelf: 'center' },
  quickPanel: { width: 300, backgroundColor: '#EDF3F8', borderLeftWidth: 1, borderLeftColor: colors.border, padding: 16, gap: 12 },
  quickHeader: { borderRadius: radii.lg, padding: 16, gap: 4 },
  quickEyebrow: { color: '#D8EEF4', fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8 },
  quickHeadline: { color: colors.white, fontSize: 18, fontWeight: '900' },
  radarPreviewCard: { backgroundColor: colors.white, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  quickPreviewFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  quickPreviewTitle: { color: colors.navy, fontWeight: '900' },
  quickPreviewLink: { color: colors.teal, fontWeight: '800' },
  quickFeatureGrid: { flexDirection: 'row', gap: 10 },
  quickFeatureTile: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 18,
    alignItems: 'center'
  },
  quickFeatureTileText: { color: colors.navy, fontWeight: '800' },
  quickSummaryCard: { padding: 16 },
  quickSummaryTitle: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  quickBalanceRow: { flexDirection: 'row', gap: 8 },
  quickBalanceChip: { flex: 1, borderRadius: radii.md, padding: 10, gap: 4 },
  quickBalancePositive: { backgroundColor: colors.greenSoft },
  quickBalanceNegative: { backgroundColor: colors.orangeSoft },
  quickBalanceLabel: { color: colors.textSoft, fontSize: 11, fontWeight: '700' },
  quickBalancePositiveText: { color: colors.green, fontWeight: '900' },
  quickBalanceNegativeText: { color: colors.orange, fontWeight: '900' },
  quickOpenList: { gap: 8 },
  quickEmpty: { color: colors.muted, fontWeight: '700' },
  quickOpenItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  quickOpenAvatar: { width: 30, height: 30, borderRadius: radii.pill, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  quickOpenAvatarText: { color: colors.navy, fontWeight: '900', fontSize: 12 },
  quickOpenTexts: { flex: 1 },
  quickOpenName: { color: colors.text, fontWeight: '800' },
  quickOpenReason: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  quickPositiveSmall: { color: colors.green, fontWeight: '900' },
  quickNegativeSmall: { color: colors.orange, fontWeight: '900' },
  miniRadar: { height: 140, backgroundColor: '#E9EEF4', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  miniRingOuter: { width: 90, height: 90, borderRadius: radii.pill, borderWidth: 1, borderColor: '#CDD8E3', alignItems: 'center', justifyContent: 'center' },
  miniRingInner: { width: 46, height: 46, borderRadius: radii.pill, borderWidth: 1, borderColor: '#CDD8E3', alignItems: 'center', justifyContent: 'center' },
  miniUserDot: { width: 12, height: 12, borderRadius: radii.pill, backgroundColor: colors.navy },
  miniDot: { position: 'absolute', width: 10, height: 10, borderRadius: radii.pill },
  miniDotPositive: { backgroundColor: colors.green },
  miniDotNegative: { backgroundColor: colors.orange },
  miniDotNeutral: { backgroundColor: colors.muted },
  tabs: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 18, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: colors.border },
  tab: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, paddingHorizontal: 4, borderRadius: radii.md, backgroundColor: colors.cardMuted },
  activeTab: { backgroundColor: colors.navy },
  tabText: { color: colors.muted, fontWeight: '900', fontSize: 12, textAlign: 'center' },
  activeTabText: { color: 'white' }
});
