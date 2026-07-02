import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import SettingsToggle from '../components/SettingsToggle';
import { colors, radii } from '../theme';
import { AppData, BudgetSummary, User } from '../types';
import { chf } from '../utils/format';

export default function ProfileScreen({
  user,
  data,
  summary,
  onSave,
  onSaveMapConsent,
  onSavePreferences,
  onLogout
}: {
  user: User;
  data: AppData;
  summary: BudgetSummary;
  onSave: (profile: { name: string; email: string; phone: string; avatarUri?: string; showOnMap?: boolean }) => Promise<void>;
  onSaveMapConsent: (showOnMap: boolean) => void;
  onSavePreferences: (preferences: Partial<User['preferences']>) => void;
  onLogout: () => void;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [avatarUri, setAvatarUri] = useState(user.avatarUri);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
    setAvatarUri(user.avatarUri);
  }, [user.avatarUri, user.email, user.name, user.phone]);

  const saveProfile = async (nextAvatarUri = avatarUri, successMessage = 'Profil gespeichert.') => {
    const nextName = name.trim();
    const nextEmail = email.trim();
    const nextPhone = phone.trim();
    const phoneDigits = nextPhone.replace(/\D/g, '');

    if (!nextName) {
      setError('Bitte gib einen Namen ein.');
      setSaved('');
      return;
    }

    if (!nextEmail || !nextEmail.includes('@')) {
      setError('Bitte gib eine gültige E-Mail ein.');
      setSaved('');
      return;
    }

    if (phoneDigits.length < 7) {
      setError('Bitte gib eine gültige Telefonnummer ein.');
      setSaved('');
      return;
    }

    setSaving(true);
    setError('');
    setSaved('');

    try {
      await onSave({ name: nextName, email: nextEmail, phone: nextPhone, avatarUri: nextAvatarUri });
      setSaved(successMessage);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'Unbekannter Fehler';
      setError(`Profil konnte nicht in Supabase gespeichert werden: ${message}`);
    } finally {
      setSaving(false);
    }
  };

  const pickImage = async (source: 'camera' | 'library') => {
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setError(source === 'camera' ? 'Kamera-Zugriff wurde nicht erlaubt.' : 'Galerie-Zugriff wurde nicht erlaubt.');
      setSaved('');
      return;
    }

    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });

    if (!result.canceled) {
      const nextAvatarUri = result.assets[0]?.uri;
      setAvatarUri(nextAvatarUri);
      await saveProfile(nextAvatarUri, 'Profilbild erfolgreich hochgeladen.');
    }
  };

  const displayName = user.name || 'Neuer Nutzer';
  const displayEmail = user.email || 'E-Mail fehlt';
  const displayPhone = user.phone || 'Telefonnummer fehlt';

  return (
    <View style={styles.stack}>
      <Header title="Profil" subtitle={user.profileComplete ? 'Dein Konto ist bereit' : 'Lege dein echtes PayStation-Konto an'} />
      {!user.profileComplete ? (
        <AppCard style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>Profil abschliessen</Text>
          <Text style={styles.noticeText}>Name, E-Mail und Telefonnummer sind nötig, damit Freunde dich eindeutig hinzufügen können.</Text>
        </AppCard>
      ) : null}
      <AppCard>
        <View style={styles.heroRow}>
          <View style={styles.avatar}>
            {user.avatarUri ? <Image source={{ uri: user.avatarUri }} style={styles.avatarImage} /> : <Text style={styles.avatarText}>{displayName.trim().charAt(0).toUpperCase() || 'P'}</Text>}
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>{displayName}</Text>
            <Text style={styles.heroMail}>{displayEmail}</Text>
            <Text style={styles.heroPhone}>{displayPhone}</Text>
          </View>
        </View>
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Persönliche Daten</Text>
        <Text style={styles.sectionCopy}>Diese Angaben werden für dein Konto und für die Freundesuche verwendet.</Text>
        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Dein Name" />
        <Text style={styles.label}>E-Mail</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="dein.name@mail.ch" />
        <Text style={styles.label}>Telefonnummer</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+41 79 123 45 67" />
        <Text style={styles.label}>Profilbild</Text>
        <View style={styles.imageActions}>
          <PrimaryButton onPress={() => pickImage('camera')} variant="secondary">Kamera</PrimaryButton>
          <PrimaryButton onPress={() => pickImage('library')} variant="secondary">Galerie</PrimaryButton>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {saved ? <Text style={styles.saved}>{saved}</Text> : null}
        <View style={styles.actions}>
          <PrimaryButton onPress={() => saveProfile()}>{saving ? 'Speichert...' : 'Profil speichern'}</PrimaryButton>
          <PrimaryButton
            onPress={() => {
              setName(user.name);
              setEmail(user.email);
              setPhone(user.phone);
              setAvatarUri(user.avatarUri);
              setError('');
              setSaved('');
            }}
            variant="secondary"
          >
            Zurücksetzen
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
          <Text style={styles.sectionCopy}>Steuere hier die wichtigsten Freigaben für Profil und Alltag.</Text>
          <View style={styles.toggleList}>
            <SettingsToggle
              title="Auf PayMap anzeigen"
              description="Teilt deinen Standort nur mit akzeptierten Freunden, wenn du zustimmst."
              value={user.showOnMap}
              onToggle={onSaveMapConsent}
            />
            <SettingsToggle
              title="Standortfreigabe"
              description="Erlaubt lokale Features rund um Treffpunkte und gemeinsame Zahlungen."
              value={user.preferences.locationSharingEnabled}
              onToggle={nextValue => onSavePreferences({ locationSharingEnabled: nextValue })}
            />
            <SettingsToggle
              title="Benachrichtigungen"
              description="Informiert dich über offene Beträge, neue Einträge und Profilaktionen."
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
          <AccountRow label="Speicherung" value="Lokal auf diesem Gerät" />
          <AccountRow label="Status" value={user.profileComplete ? 'Aktiv' : 'Unvollständig'} />
        </View>
        <PrimaryButton variant="secondary" onPress={onLogout}>Ausloggen</PrimaryButton>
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
  noticeCard: {
    backgroundColor: colors.aqua,
    borderColor: '#B9E5EE'
  },
  noticeTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '900'
  },
  noticeText: {
    color: colors.textSoft,
    lineHeight: 20
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: radii.pill,
    backgroundColor: colors.aqua,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  avatarImage: {
    width: '100%',
    height: '100%'
  },
  avatarText: {
    color: colors.navy,
    fontSize: 28,
    fontWeight: '900'
  },
  heroCopy: {
    flex: 1,
    gap: 5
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
  heroPhone: {
    color: colors.textSoft,
    fontWeight: '700'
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
  imageActions: {
    flexDirection: 'row',
    gap: 10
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
