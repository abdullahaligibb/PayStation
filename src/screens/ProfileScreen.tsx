import { StyleSheet, Text, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radii } from '../theme';

export default function ProfileScreen() {
  return (
    <View style={styles.stack}>
      <Header title="Profil" subtitle="Dein Bereich für Konto, Einstellungen und Überblick" />
      <AppCard>
        <View style={styles.heroRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>P</Text>
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>Dein Profilbereich</Text>
            <Text style={styles.heroText}>Hier entsteht die Zentrale für persönliche Daten, Statistiken und App-Einstellungen.</Text>
          </View>
        </View>
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Persönliche Daten</Text>
        <Text style={styles.sectionCopy}>Name, E-Mail und Bearbeitungsfelder folgen in den nächsten Profil-Schritten.</Text>
        <PrimaryButton onPress={() => {}} variant="secondary">Demnächst verfügbar</PrimaryButton>
      </AppCard>
      <View style={styles.row}>
        <AppCard style={styles.halfCard}>
          <Text style={styles.sectionTitle}>Statistiken</Text>
          <Text style={styles.sectionCopy}>Budget- und Nutzungswerte werden hier gebündelt angezeigt.</Text>
        </AppCard>
        <AppCard style={styles.halfCard}>
          <Text style={styles.sectionTitle}>Einstellungen</Text>
          <Text style={styles.sectionCopy}>Benachrichtigungen, Freigaben und Kontooptionen kommen als nächstes dazu.</Text>
        </AppCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 16
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    backgroundColor: colors.aqua,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: {
    color: colors.navy,
    fontSize: 28,
    fontWeight: '900'
  },
  heroCopy: {
    flex: 1,
    gap: 6
  },
  heroTitle: {
    color: colors.navy,
    fontSize: 20,
    fontWeight: '900'
  },
  heroText: {
    color: colors.textSoft,
    lineHeight: 20
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  halfCard: {
    flexGrow: 1,
    flexBasis: 220
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '900'
  },
  sectionCopy: {
    color: colors.textSoft,
    lineHeight: 20
  }
});
