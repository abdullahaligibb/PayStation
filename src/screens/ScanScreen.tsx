import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AmountCard from '../components/AmountCard';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { Friend, User } from '../types';
import { colors, shadow } from '../theme';
import { splitBill } from '../utils/calculations';
import { chf } from '../utils/format';

type SharedBillPayload = { totalAmount: number; description: string; payerId: string; participantIds: string[] };

export default function ScanScreen({ user, friends, onSaveBill }: { user: User; friends: Friend[]; onSaveBill?: (payload: SharedBillPayload) => void }) {
  const people = [{ id: user.id, name: user.name }, ...friends];
  const [detectedAmount, setDetectedAmount] = useState<number | null>(null);
  const [participantIds, setParticipantIds] = useState<string[]>([user.id]);
  const [payerId, setPayerId] = useState<string>(user.id);
  const simulateScan = () => setDetectedAmount(Math.round((20 + Math.random() * 100) * 100) / 100);
  const toggleParticipant = (id: string) =>
    setParticipantIds(current => (current.includes(id) ? current.filter(personId => personId !== id) : [...current, id]));
  const canSave = detectedAmount !== null && participantIds.length >= 2 && participantIds.includes(payerId);
  const saveBill = () => {
    if (detectedAmount === null || participantIds.length < 2 || !participantIds.includes(payerId)) return;
    onSaveBill?.({ totalAmount: detectedAmount, description: 'Gescannte Rechnung', payerId, participantIds });
    setDetectedAmount(null);
    setParticipantIds([user.id]);
    setPayerId(user.id);
  };
  return (
    <View style={styles.stack}>
      <Header title="Rechnung scannen" subtitle="Beleg erfassen und aufteilen" />
      <View style={styles.scanArea}>
        <View style={styles.frame}>
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
          <Text style={styles.frameHint}>Beleg im Rahmen positionieren</Text>
        </View>
      </View>
      <PrimaryButton onPress={simulateScan}>{detectedAmount === null ? 'Beleg scannen' : 'Erneut scannen'}</PrimaryButton>
      {detectedAmount !== null ? (
        <>
          <AmountCard label="Erkannter Betrag" amount={detectedAmount} />
          <AppCard>
            <Text style={styles.cardTitle}>Wer war dabei?</Text>
            <View style={styles.chips}>
              {people.map(person => {
                const selected = participantIds.includes(person.id);
                return (
                  <TouchableOpacity key={person.id} style={[styles.chip, selected && styles.chipActive]} onPress={() => toggleParticipant(person.id)}>
                    <Text style={[styles.chipText, selected && styles.chipTextActive]}>{person.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </AppCard>
          <AppCard>
            <Text style={styles.cardTitle}>Wer hat bezahlt?</Text>
            <View style={styles.chips}>
              {people.filter(person => participantIds.includes(person.id)).map(person => {
                const selected = payerId === person.id;
                return (
                  <TouchableOpacity key={person.id} style={[styles.chip, selected && styles.chipActive]} onPress={() => setPayerId(person.id)}>
                    <Text style={[styles.chipText, selected && styles.chipTextActive]}>{person.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </AppCard>
          {canSave && detectedAmount !== null ? (
            <Text style={styles.splitHint}>Aufteilung: {chf(splitBill(detectedAmount, participantIds.length))} pro Person</Text>
          ) : (
            <Text style={styles.splitHint}>Wähle mindestens zwei Personen und den Zahler.</Text>
          )}
          <PrimaryButton onPress={saveBill} variant={canSave ? 'primary' : 'secondary'}>Als gemeinsame Rechnung speichern</PrimaryButton>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  scanArea: { height: 300, backgroundColor: colors.navy, borderRadius: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...shadow },
  frame: { width: 210, height: 250, alignItems: 'center', justifyContent: 'center' },
  corner: { position: 'absolute', width: 30, height: 30, borderColor: 'white' },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  frameHint: { color: 'rgba(255,255,255,0.85)', fontWeight: '700', textAlign: 'center', paddingHorizontal: 16 },
  cardTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#E8EEF4' },
  chipActive: { backgroundColor: colors.navy },
  chipText: { color: colors.muted, fontWeight: '800' },
  chipTextActive: { color: 'white' },
  splitHint: { color: colors.muted, fontWeight: '600', textAlign: 'center' }
});
