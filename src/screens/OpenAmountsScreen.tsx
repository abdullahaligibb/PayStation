import { StyleSheet, Text, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import OpenAmountItem, { OpenAmount } from '../components/OpenAmountItem';
import { colors } from '../theme';

export default function OpenAmountsScreen({ openAmounts }: { openAmounts: OpenAmount[] }) {
  return (
    <View style={styles.stack}>
      <Header title="Offene Beträge" subtitle="Wer schuldet wem wie viel" />
      <AppCard>
        <Text style={styles.cardTitle}>Übersicht</Text>
        {openAmounts.map(item => <OpenAmountItem key={item.id} item={item} />)}
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  cardTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginBottom: 6 }
});
