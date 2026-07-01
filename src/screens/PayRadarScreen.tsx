import { StyleSheet, View } from 'react-native';
import Header from '../components/Header';

export default function PayRadarScreen() {
  return (
    <View style={styles.stack}>
      <Header title="PayRadar" subtitle="Freunde in der Nähe" />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 }
});
