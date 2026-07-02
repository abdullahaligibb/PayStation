import { StyleSheet, View } from 'react-native';
import Header from '../components/Header';

export default function ScanScreen() {
  return (
    <View style={styles.stack}>
      <Header title="Rechnung scannen" subtitle="Beleg erfassen und aufteilen" />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 }
});
