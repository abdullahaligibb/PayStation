import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { CaptureDraft, Transaction, TransactionType } from '../types';
import { colors, radii } from '../theme';
import { createId } from '../utils/calculations';

export default function TransactionScreen({
  transaction,
  initialDraft,
  onSave,
  onCancel
}: {
  transaction?: Transaction;
  initialDraft?: CaptureDraft;
  onSave: (transaction: Transaction) => void;
  onCancel: () => void;
}) {
  const [type, setType] = useState<TransactionType>(transaction?.type ?? initialDraft?.type ?? 'expense');
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : '');
  const [category, setCategory] = useState(transaction?.category ?? initialDraft?.category ?? '');
  const [description, setDescription] = useState(transaction?.description ?? initialDraft?.description ?? '');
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
    onSave({
      id: transaction?.id ?? createId('tx'),
      type,
      amount: parsed,
      category: category.trim(),
      description: description.trim() || category.trim(),
      date: transaction?.date ?? new Date().toISOString()
    });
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
  actions: { gap: 10, marginTop: 4 }
});
