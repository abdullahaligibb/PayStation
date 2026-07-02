import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii } from '../theme';

export default function Header({
  title,
  subtitle,
  eyebrow
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
}) {
  return (
    <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={styles.header}>
      <View pointerEvents="none" style={styles.glowLarge} />
      <View pointerEvents="none" style={styles.glowSmall} />
      <View style={styles.content}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    minHeight: 124
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 22,
    gap: 4
  },
  glowLarge: {
    position: 'absolute',
    right: -30,
    top: -20,
    width: 160,
    height: 160,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.11)'
  },
  glowSmall: {
    position: 'absolute',
    right: 70,
    bottom: -34,
    width: 110,
    height: 110,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.08)'
  },
  eyebrow: {
    color: '#D8EEF4',
    fontWeight: '700'
  },
  title: {
    color: colors.white,
    fontSize: 32,
    fontWeight: '900'
  },
  subtitle: {
    color: '#E6F6FA',
    fontWeight: '600'
  }
});
