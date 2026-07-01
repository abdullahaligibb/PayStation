import { StyleSheet, View } from 'react-native';
import Header from '../components/Header';
import { colors, shadow } from '../theme';

export default function PayRadarScreen() {
  return (
    <View style={styles.stack}>
      <Header title="PayRadar" subtitle="Freunde in der Nähe" />
      <View style={styles.radarCard}>
        <View style={styles.ringOuter}>
          <View style={styles.ringMiddle}>
            <View style={styles.ringInner}>
              <View style={styles.userDot} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  radarCard: { height: 280, backgroundColor: '#E9EEF3', borderRadius: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...shadow },
  ringOuter: { width: 240, height: 240, borderRadius: 999, borderWidth: 1, borderColor: '#C7D3DE', alignItems: 'center', justifyContent: 'center' },
  ringMiddle: { width: 160, height: 160, borderRadius: 999, borderWidth: 1, borderColor: '#C7D3DE', alignItems: 'center', justifyContent: 'center' },
  ringInner: { width: 80, height: 80, borderRadius: 999, borderWidth: 1, borderColor: '#C7D3DE', alignItems: 'center', justifyContent: 'center' },
  userDot: { width: 18, height: 18, borderRadius: 999, backgroundColor: colors.navy, borderWidth: 3, borderColor: 'white' }
});
