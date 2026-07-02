import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radii } from '../theme';
import { CaptureDraft, Friend, Transaction, TransactionType } from '../types';
import { createId, TransactionOpenAmountPayload } from '../utils/calculations';

export default function TransactionScreen({
  transaction,
  friends,
  initialDraft,
  onSave,
  onCancel
}: {
  transaction?: Transaction;
  friends: Friend[];
  initialDraft?: CaptureDraft;
  onSave: (transaction: Transaction, openAmount?: TransactionOpenAmountPayload) => void;
  onCancel: () => void;
}) {
  const [type, setType] = useState<TransactionType>(transaction?.type ?? initialDraft?.type ?? 'expense');
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : '');
  const [category, setCategory] = useState(transaction?.category ?? initialDraft?.category ?? '');
  const [description, setDescription] = useState(transaction?.description ?? initialDraft?.description ?? '');
  const [settleWithFriend, setSettleWithFriend] = useState(false);
  const [selectedFriendId, setSelectedFriendId] = useState(friends[0]?.id ?? '');
  const [settlementAmount, setSettlementAmount] = useState('');
  const [error, setError] = useState('');

  const save = () => {
    const parsed = Number(amount.replace(',', '.'));
    if (!amount.trim() || Number.isNaN(parsed) || parsed <= 0) {
      setError('Bitte gib einen Betrag grösser als 0 ein.');
      return;
    }
    if (!category.trim()) {
      setError('Bitte gib eine Kategorie ein.');
      return;
    }

    const parsedSettlementAmount = settlementAmount.trim() ? Number(settlementAmount.replace(',', '.')) : parsed;
    if (settleWithFriend && !selectedFriendId) {
      setError('Bitte wähle einen Freund aus.');
      return;
    }
    if (settleWithFriend && (Number.isNaN(parsedSettlementAmount) || parsedSettlementAmount <= 0)) {
      setError('Bitte gib einen gültigen offenen Betrag ein.');
      return;
    }

    const transactionId = transaction?.id ?? createId('tx');
    const transactionDate = transaction?.date ?? new Date().toISOString();
    const nextTransaction = {
      id: transactionId,
      type,
      amount: parsed,
      category: category.trim(),
      description: description.trim() || category.trim(),
      date: transactionDate
    };
    const openAmount: TransactionOpenAmountPayload | undefined = !settleWithFriend ? undefined : {
      friendId: selectedFriendId,
      direction: type === 'expense' ? 'receivable' : 'payable',
      amount: parsedSettlementAmount,
      reason: nextTransaction.description
    };

    onSave(nextTransaction, openAmount);
  };

  return (
    <View style={styles.stack}>
      <Header title={transaction ? 'Transaktion bearbeiten' : 'Transaktion erfassen'} />
      <AppCard>
        <Text style={styles.label}>Art</Text>
        <View style={styles.segment}>
          {(['income', 'expense'] as TransactionType[]).map(item => (
            <TouchableOpacity key={item} style={[styles.segmentItem, type === item && styles.active]} onPress={() => setType(item)}>
              <Text style={[styles.segmentText, type === item && styles.activeText]}>{item === 'income' ? 'Einnahme' : 'Ausgabe'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </AppCard>
      <AppCard>
        <Text style={styles.label}>Betrag (CHF)</Text>
        <TextInput style={styles.largeInput} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={colors.muted} />
      </AppCard>
      <AppCard>
        <Text style={styles.label}>Kategorie</Text>
        <TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder="Kategorie wählen" placeholderTextColor={colors.muted} />
      </AppCard>
      <AppCard>
        <Text style={styles.label}>Beschreibung</Text>
        <TextInput style={styles.input} value={description} onChangeText={setDescription} placeholder="z.B. Mittagessen mit Freunden" placeholderTextColor={colors.muted} />
      </AppCard>
      <AppCard>
        <Text style={styles.label}>Freund abrechnen</Text>
        <View style={styles.segment}>
          {[
            { key: false, label: 'Nein' },
            { key: true, label: 'Ja' }
          ].map(item => (
            <TouchableOpacity key={String(item.key)} style={[styles.segmentItem, settleWithFriend === item.key && styles.active]} onPress={() => setSettleWithFriend(item.key)}>
              <Text style={[styles.segmentText, settleWithFriend === item.key && styles.activeText]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {settleWithFriend ? (
          <View style={styles.settlementStack}>
            <Text style={styles.helperText}>{type === 'expense' ? 'Ausgabe: Der Freund schuldet dir Geld.' : 'Einnahme: Du schuldest dem Freund Geld.'}</Text>
            <Text style={styles.helperText}>Freund</Text>
            {friends.length ? (
              <View style={styles.friendGrid}>
                {friends.map(friend => (
                  <TouchableOpacity key={friend.id} style={[styles.friendChip, selectedFriendId === friend.id && styles.friendChipActive]} onPress={() => setSelectedFriendId(friend.id)}>
                    <Text style={[styles.friendChipText, selectedFriendId === friend.id && styles.friendChipTextActive]} numberOfLines={1}>{friend.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={styles.helperText}>Füge zuerst einen Freund hinzu.</Text>
            )}
            <Text style={styles.helperText}>Offener Betrag (leer = voller Betrag)</Text>
            <TextInput style={styles.input} value={settlementAmount} onChangeText={setSettlementAmount} keyboardType="decimal-pad" placeholder={amount || '0.00'} placeholderTextColor={colors.muted} />
          </View>
        ) : null}
      </AppCard>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.actions}>
        <PrimaryButton onPress={save}>{transaction ? 'Änderungen speichern' : 'Speichern'}</PrimaryButton>
        <PrimaryButton onPress={onCancel} variant="secondary">Abbrechen</PrimaryButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  label: { color: colors.text, fontWeight: '800', marginBottom: 8 },
  segment: { flexDirection: 'row', backgroundColor: '#EEF2F6', borderRadius: radii.md, padding: 6, gap: 8 },
  segmentItem: { flex: 1, paddingVertical: 14, borderRadius: radii.md, alignItems: 'center' },
  active: { backgroundColor: colors.red },
  segmentText: { color: colors.muted, fontWeight: '800' },
  activeText: { color: 'white' },
  largeInput: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'white',
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 18,
    color: colors.text,
    fontSize: 20
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'white',
    borderRadius: radii.md,
    padding: 15,
    color: colors.text
  },
  error: { color: colors.red, fontWeight: '700', marginTop: -2 },
  actions: { gap: 10, marginTop: 4 },
  settlementStack: { gap: 10, marginTop: 12 },
  helperText: { color: colors.textSoft, fontSize: 12, fontWeight: '700' },
  friendGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  friendChip: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.cardMuted, borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 9, maxWidth: '100%' },
  friendChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  friendChipText: { color: colors.textSoft, fontWeight: '800' },
  friendChipTextActive: { color: colors.white }
});
