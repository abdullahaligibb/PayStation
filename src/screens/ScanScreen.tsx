import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AmountCard from '../components/AmountCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { colors, shadow } from '../theme';

export default function ScanScreen() {
  const [detectedAmount, setDetectedAmount] = useState<number | null>(null);
  const simulateScan = () => setDetectedAmount(Math.round((20 + Math.random() * 100) * 100) / 100);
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
      {detectedAmount !== null ? <AmountCard label="Erkannter Betrag" amount={detectedAmount} /> : null}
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
  frameHint: { color: 'rgba(255,255,255,0.85)', fontWeight: '700', textAlign: 'center', paddingHorizontal: 16 }
});
