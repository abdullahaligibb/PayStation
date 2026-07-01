import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { appScreens } from './src/navigation/screens';
import HomeScreen from './src/screens/HomeScreen';
import OpenAmountsScreen from './src/screens/OpenAmountsScreen';
import TransactionScreen from './src/screens/TransactionScreen';
import { loadAppData, saveAppData } from './src/services/storage';
import { colors } from './src/theme';
import { AppData, BudgetSummary, ScreenKey, Transaction } from './src/types';
import { getBudgetSummary, upsertTransaction } from './src/utils/calculations';

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [screen, setScreen] = useState<ScreenKey>('home');
  const { width, height } = useWindowDimensions();
  const isTabletLayout = width >= 900 && width > height;

  useEffect(() => {
    loadAppData().then(setData);
  }, []);

  useEffect(() => {
    if (data) saveAppData(data);
  }, [data]);

  const summary = useMemo(() => (data ? getBudgetSummary(data.transactions) : null), [data]);

  if (!data || !summary) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.loading}>
          <ActivityIndicator color={colors.navy} size="large" />
          <Text style={styles.loadingText}>PayStation wird geladen...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const saveTransaction = (transaction: Transaction) => {
    setData(upsertTransaction(data, transaction));
    setScreen('home');
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <SafeAreaView style={styles.safe}>
          <StatusBar style="light" />
          {isTabletLayout ? (
            <View style={styles.tabletShell}>
              <Sidebar current={screen} onNavigate={setScreen} />
              <ScrollView style={styles.main} contentContainerStyle={styles.tabletContent}>
                <ScreenContent screen={screen} data={data} summary={summary} onNavigate={setScreen} onSaveTransaction={saveTransaction} />
              </ScrollView>
            </View>
          ) : (
            <>
              <View style={styles.appBar}>
                <Text style={styles.brand}>PayStation</Text>
              </View>
              <ScrollView style={styles.main} contentContainerStyle={styles.content}>
                <ScreenContent screen={screen} data={data} summary={summary} onNavigate={setScreen} onSaveTransaction={saveTransaction} />
              </ScrollView>
              <BottomTabs current={screen} onNavigate={setScreen} />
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
  onNavigate,
  onSaveTransaction
}: {
  screen: ScreenKey;
  data: AppData;
  summary: BudgetSummary;
  onNavigate: (screen: ScreenKey) => void;
  onSaveTransaction: (transaction: Transaction) => void;
}) {
  if (screen === 'home') {
    return <HomeScreen data={data} summary={summary} navigate={onNavigate} />;
  }

  if (screen === 'open') {
    return <OpenAmountsScreen openAmounts={data.openAmounts} friends={data.friends} />;
  }

  return <TransactionScreen onSave={onSaveTransaction} onCancel={() => onNavigate('home')} />;
}

function Sidebar({ current, onNavigate }: { current: ScreenKey; onNavigate: (screen: ScreenKey) => void }) {
  return (
    <View style={styles.sidebar}>
      <Text style={styles.sidebarBrand}>PayStation</Text>
      <Text style={styles.sidebarSubline}>Budget & Split</Text>
      <View style={styles.sidebarNav}>
        {appScreens.map(item => (
          <TouchableOpacity key={item.key} style={[styles.sideItem, current === item.key && styles.activeSideItem]} onPress={() => onNavigate(item.key)}>
            <Text style={[styles.sideText, current === item.key && styles.activeSideText]}>{item.label}</Text>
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
          <Text style={[styles.tabText, current === item.key && styles.activeTabText]}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  loadingText: { color: colors.navy, marginTop: 12, fontWeight: '700' },
  tabletShell: { flex: 1, flexDirection: 'row', backgroundColor: colors.background },
  sidebar: { width: 220, backgroundColor: colors.navy, padding: 20 },
  sidebarBrand: { color: 'white', fontSize: 24, fontWeight: '900' },
  sidebarSubline: { color: '#BFD4E3', fontWeight: '700', marginTop: 4, marginBottom: 24 },
  sidebarNav: { gap: 8 },
  sideItem: { paddingVertical: 13, paddingHorizontal: 14, borderRadius: 8 },
  activeSideItem: { backgroundColor: colors.teal },
  sideText: { color: '#DDEAF2', fontWeight: '800' },
  activeSideText: { color: 'white' },
  appBar: { backgroundColor: colors.navy, paddingHorizontal: 18, paddingVertical: 18 },
  brand: { color: 'white', fontSize: 24, fontWeight: '900' },
  main: { flex: 1 },
  content: { padding: 16, paddingBottom: 96, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  tabletContent: { padding: 24, gap: 16, maxWidth: 840, width: '100%', alignSelf: 'center' },
  tabs: { flexDirection: 'row', gap: 10, padding: 12, paddingBottom: 18, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: colors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 8, backgroundColor: '#E8EEF4' },
  activeTab: { backgroundColor: colors.navy },
  tabText: { color: colors.muted, fontWeight: '900' },
  activeTabText: { color: 'white' }
});
