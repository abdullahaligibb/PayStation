import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import SettingsToggle from '../components/SettingsToggle';
import { AppData, BudgetSummary, User } from '../types';
import { colors, radii } from '../theme';
import { chf } from '../utils/format';

export default function ProfileScreen({
  user,
  data,
  summary,
  onSave,
  onSavePreferences
}: {
  user: User;
  data: AppData;
  summary: BudgetSummary;
  onSave: (profile: { name: string; email: string }) => void;
  onSavePreferences: (preferences: Partial<User['preferences']>) => void;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
  }, [user.email, user.name]);

  const handleSave = () => {
    const nextName = name.trim();
    const nextEmail = email.trim();

    if (!nextName) {
      setError('Bitte gib einen Namen ein.');
      setSaved('');
      return;
    }

    if (!nextEmail || !nextEmail.includes('@')) {
      setError('Bitte gib eine gueltige E-Mail ein.');
      setSaved('');
      return;
    }

    onSave({ name: nextName, email: nextEmail });
    setError('');
    setSaved('Profil gespeichert.');
  };

  return (
    <View style={styles.stack}>
      <Header title="Profil" subtitle="Dein Bereich fuer Konto, Einstellungen und Ueberblick" />
      <AppCard>
        <View style={styles.heroRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name.trim().charAt(0).toUpperCase() || 'P'}</Text>
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>{user.name}</Text>
            <Text style={styles.heroMail}>{user.email}</Text>
            <Text style={styles.heroText}>Hier verwaltest du deine persoenlichen Daten, damit Home und Profil immer synchron bleiben.</Text>
          </View>
        </View>
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Persoenliche Daten</Text>
        <Text style={styles.sectionCopy}>Passe hier deinen Namen und deine E-Mail an. Der Begruessungstext auf Home uebernimmt den Namen direkt.</Text>
        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Dein Name" />
        <Text style={styles.label}>E-Mail</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="dein.name@mail.ch" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {saved ? <Text style={styles.saved}>{saved}</Text> : null}
        <View style={styles.actions}>
          <PrimaryButton onPress={handleSave}>Profil speichern</PrimaryButton>
          <PrimaryButton
            onPress={() => {
              setName(user.name);
              setEmail(user.email);
              setError('');
              setSaved('');
            }}
            variant="secondary"
          >
            Zuruecksetzen
          </PrimaryButton>
        </View>
      </AppCard>
      <View style={styles.row}>
        <AppCard style={styles.halfCard}>
          <Text style={styles.sectionTitle}>Statistiken</Text>
          <View style={styles.statsGrid}>
            <StatBox label="Transaktionen" value={String(data.transactions.length)} />
            <StatBox label="Freunde" value={String(data.friends.length)} />
            <StatBox label="Offen" value={String(data.openAmounts.filter(item => item.status === 'open').length)} />
            <StatBox label="Budget" value={chf(summary.available)} />
          </View>
        </AppCard>
        <AppCard style={styles.halfCard}>
          <Text style={styles.sectionTitle}>Einstellungen</Text>
          <Text style={styles.sectionCopy}>Steuere hier die wichtigsten Freigaben fuer Profil und Alltag.</Text>
          <View style={styles.toggleList}>
            <SettingsToggle
              title="Standortfreigabe"
              description="Erlaubt lokale Features rund um Treffpunkte und gemeinsame Zahlungen."
              value={user.preferences.locationSharingEnabled}
              onToggle={nextValue => onSavePreferences({ locationSharingEnabled: nextValue })}
            />
            <SettingsToggle
              title="Benachrichtigungen"
              description="Informiert dich ueber offene Betraege, neue Eintraege und Profilaktionen."
              value={user.preferences.notificationsEnabled}
              onToggle={nextValue => onSavePreferences({ notificationsEnabled: nextValue })}
            />
          </View>
        </AppCard>
      </View>
      <AppCard>
        <Text style={styles.sectionTitle}>Konto</Text>
        <View style={styles.accountList}>
          <AccountRow label="Konto-ID" value={user.id} />
          <AccountRow label="Speicherung" value="Lokal auf diesem Geraet" />
          <AccountRow label="Status" value={user.preferences.notificationsEnabled ? 'Aktiv' : 'Eingeschraenkt'} />
        </View>
      </AppCard>
    </View>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function AccountRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.accountRow}>
      <Text style={styles.accountLabel}>{label}</Text>
      <Text style={styles.accountValue}>{value}</Text>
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
  heroMail: {
    color: colors.teal,
    fontWeight: '800'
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
  },
  label: {
    color: colors.text,
    fontWeight: '800',
    marginTop: 6
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: radii.md,
    padding: 13,
    color: colors.text
  },
  actions: {
    gap: 10
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  statBox: {
    flexGrow: 1,
    flexBasis: 120,
    backgroundColor: colors.cardMuted,
    borderRadius: radii.md,
    padding: 14,
    gap: 4
  },
  statLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700'
  },
  statValue: {
    color: colors.navy,
    fontWeight: '900'
  },
  toggleList: {
    gap: 14
  },
  accountList: {
    gap: 12
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  accountLabel: {
    color: colors.textSoft,
    fontWeight: '700'
  },
  accountValue: {
    color: colors.navy,
    fontWeight: '900',
    flexShrink: 1,
    textAlign: 'right'
  },
  error: {
    color: colors.red,
    fontWeight: '700'
  },
  saved: {
    color: colors.green,
    fontWeight: '700'
  }
});
