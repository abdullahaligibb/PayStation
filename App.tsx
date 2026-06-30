import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import TransactionScreen from './src/screens/TransactionScreen';
import { loadAppData, saveAppData } from './src/services/storage';
import { colors } from './src/theme';
import { AppData, ScreenKey, Transaction } from './src/types';
import { getBudgetSummary, upsertTransaction } from './src/utils/calculations';

const tabs: { key: ScreenKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'capture', label: 'Erfassen' }
];

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [screen, setScreen] = useState<ScreenKey>('home');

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
          <View style={styles.appBar}>
            <Text style={styles.brand}>PayStation</Text>
          </View>
          <ScrollView style={styles.main} contentContainerStyle={styles.content}>
            {screen === 'home' ? (
              <HomeScreen data={data} summary={summary} navigate={setScreen} />
            ) : (
              <TransactionScreen onSave={saveTransaction} onCancel={() => setScreen('home')} />
            )}
          </ScrollView>
          <View style={styles.tabs}>
            {tabs.map(item => (
              <TouchableOpacity key={item.key} style={[styles.tab, screen === item.key && styles.activeTab]} onPress={() => setScreen(item.key)}>
                <Text style={[styles.tabText, screen === item.key && styles.activeTabText]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </SafeAreaView>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  loadingText: { color: colors.navy, marginTop: 12, fontWeight: '700' },
  appBar: { backgroundColor: colors.navy, paddingHorizontal: 18, paddingVertical: 18 },
  brand: { color: 'white', fontSize: 24, fontWeight: '900' },
  main: { flex: 1 },
  content: { padding: 16, paddingBottom: 96, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  tabs: { flexDirection: 'row', gap: 10, padding: 12, paddingBottom: 18, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: colors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 8, backgroundColor: '#E8EEF4' },
  activeTab: { backgroundColor: colors.navy },
  tabText: { color: colors.muted, fontWeight: '900' },
  activeTabText: { color: 'white' }
});
