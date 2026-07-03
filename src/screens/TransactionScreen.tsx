import { useEffect, useMemo, useState } from 'react';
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
  const [friendDropdownOpen, setFriendDropdownOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!friends.some(friend => friend.id === selectedFriendId)) {
      setSelectedFriendId(friends[0]?.id ?? '');
    }
  }, [friends, selectedFriendId]);

  const selectedFriend = useMemo(
    () => friends.find(friend => friend.id === selectedFriendId) ?? null,
    [friends, selectedFriendId]
  );

  const save = () => {
    const parsed = Number(amount.replace(',', '.'));

    if (!amount.trim() || Number.isNaN(parsed) || parsed <= 0) {
      setError('Bitte gib einen Betrag groesser als 0 ein.');
      return;
    }

    if (!category.trim()) {
      setError('Bitte gib eine Kategorie ein.');
      return;
    }

    const parsedSettlementAmount = settlementAmount.trim() ? Number(settlementAmount.replace(',', '.')) : parsed;

    if (settleWithFriend && !selectedFriendId) {
      setError('Bitte waehle einen Freund aus.');
      return;
    }

    if (settleWithFriend && (Number.isNaN(parsedSettlementAmount) || parsedSettlementAmount <= 0)) {
      setError('Bitte gib einen gueltigen offenen Betrag ein.');
      return;
    }

    const transactionId = transaction?.id ?? createId('tx');
    const transactionDate = transaction?.date ?? new Date().toISOString();
    // Aus dem Formular entsteht zuerst die eigentliche Transaktion.
    const nextTransaction = {
      id: transactionId,
      type,
      amount: parsed,
      category: category.trim(),
      description: description.trim() || category.trim(),
      date: transactionDate
    };
    // Bei Freund-Abrechnung entsteht zusaetzlich ein offener Betrag.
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
        <TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder="Kategorie waehlen" placeholderTextColor={colors.muted} />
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
              <View style={styles.dropdownStack}>
                <TouchableOpacity
                  style={[styles.dropdownTrigger, friendDropdownOpen && styles.dropdownTriggerOpen]}
                  onPress={() => setFriendDropdownOpen(current => !current)}
                >
                  <View style={styles.dropdownCopy}>
                    <Text style={styles.dropdownLabel}>Ausgewaehlter Freund</Text>
                    <Text style={styles.dropdownValue} numberOfLines={1}>{selectedFriend?.name ?? 'Freund auswaehlen'}</Text>
                  </View>
                  <Text style={styles.dropdownChevron}>{friendDropdownOpen ? '^' : 'v'}</Text>
                </TouchableOpacity>
                {friendDropdownOpen ? (
                  <View style={styles.dropdownMenu}>
                    {friends.map((friend, index) => {
                      const selected = selectedFriendId === friend.id;

                      return (
                        <TouchableOpacity
                          key={friend.id}
                          style={[
                            styles.dropdownOption,
                            index === 0 && styles.dropdownOptionFirst,
                            selected && styles.dropdownOptionActive
                          ]}
                          onPress={() => {
                            setSelectedFriendId(friend.id);
                            setFriendDropdownOpen(false);
                          }}
                        >
                          <View style={styles.dropdownOptionCopy}>
                            <Text style={[styles.dropdownOptionTitle, selected && styles.dropdownOptionTitleActive]} numberOfLines={1}>{friend.name}</Text>
                            <Text style={[styles.dropdownOptionMeta, selected && styles.dropdownOptionMetaActive]} numberOfLines={1}>{friend.email}</Text>
                          </View>
                          {selected ? <Text style={styles.dropdownCheck}>OK</Text> : null}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            ) : (
              <Text style={styles.helperText}>Fuege zuerst einen Freund hinzu.</Text>
            )}
            <Text style={styles.helperText}>Offener Betrag (leer = voller Betrag)</Text>
            <TextInput style={styles.input} value={settlementAmount} onChangeText={setSettlementAmount} keyboardType="decimal-pad" placeholder={amount || '0.00'} placeholderTextColor={colors.muted} />
          </View>
        ) : null}
      </AppCard>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.actions}>
        <PrimaryButton onPress={save}>{transaction ? 'Aenderungen speichern' : 'Speichern'}</PrimaryButton>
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
  dropdownStack: { gap: 8 },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'white',
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  dropdownTriggerOpen: {
    borderColor: colors.navy
  },
  dropdownCopy: { flex: 1, gap: 2 },
  dropdownLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  dropdownValue: { color: colors.text, fontWeight: '800' },
  dropdownChevron: { color: colors.navy, fontSize: 12, fontWeight: '900' },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: 'white'
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  dropdownOptionFirst: {
    borderTopWidth: 0
  },
  dropdownOptionActive: {
    backgroundColor: colors.navy
  },
  dropdownOptionCopy: { flex: 1, gap: 2 },
  dropdownOptionTitle: { color: colors.text, fontWeight: '800' },
  dropdownOptionTitleActive: { color: colors.white },
  dropdownOptionMeta: { color: colors.textSoft, fontSize: 12, fontWeight: '700' },
  dropdownOptionMetaActive: { color: '#DDEAF2' },
  dropdownCheck: { color: colors.white, fontSize: 12, fontWeight: '900' }
});
