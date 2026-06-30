import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors } from '../theme';

export default function FeatureButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: '#E8F5F8', borderColor: '#C7E7EF', borderWidth: 1, padding: 14, borderRadius: 8, flexGrow: 1, flexBasis: 150 },
  text: { color: colors.navy, fontWeight: '800', textAlign: 'center' }
});
