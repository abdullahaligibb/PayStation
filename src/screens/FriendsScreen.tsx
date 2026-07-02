import { useState } from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { AppData, Friend } from '../types';
import { colors, radii } from '../theme';

export default function FriendsScreen({
  data,
  onAddFriend
}: {
  data: AppData;
  onAddFriend: (friend: { name: string; email: string; phone: string }) => boolean;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  const handleAddFriend = () => {
    const nextName = name.trim();
    const nextEmail = email.trim();
    const nextPhone = phone.trim();
    const phoneDigits = nextPhone.replace(/\D/g, '');

    if (!data.user.profileComplete) {
      setError('Bitte richte zuerst dein eigenes Profil ein.');
      setSaved('');
      return;
    }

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

    const added = onAddFriend({ name: nextName, email: nextEmail, phone: nextPhone });

    if (!added) {
      setError('Diese Person ist bereits in deiner Freundesliste.');
      setSaved('');
      return;
    }

    setName('');
    setEmail('');
    setPhone('');
    setError('');
    setSaved('Freund hinzugefügt.');
  };

  return (
    <View style={styles.stack}>
      <Header title="Freunde" subtitle="Kontakte für gemeinsame Rechnungen verwalten" />
      <AppCard>
        <Text style={styles.sectionTitle}>Freund hinzufügen</Text>
        <Text style={styles.sectionCopy}>In der echten App wären E-Mail und Telefonnummer die Suchdaten für ein Konto. Lokal speichern wir sie direkt als Freund.</Text>
        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Name" />
        <Text style={styles.label}>E-Mail</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="name@mail.ch" />
        <Text style={styles.label}>Telefonnummer</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+41 79 123 45 67" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {saved ? <Text style={styles.saved}>{saved}</Text> : null}
        <PrimaryButton onPress={handleAddFriend}>Freund speichern</PrimaryButton>
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Deine Freunde</Text>
        {data.friends.length ? (
          <View style={styles.friendList}>
            {data.friends.map(friend => <FriendRow key={friend.id} friend={friend} />)}
          </View>
        ) : (
          <Text style={styles.emptyText}>Noch keine Freunde vorhanden.</Text>
        )}
      </AppCard>
    </View>
  );
}

function FriendRow({ friend }: { friend: Friend }) {
  return (
    <View style={styles.friendRow}>
      <View style={styles.avatar}>
        {friend.avatarUri ? <Image source={{ uri: friend.avatarUri }} style={styles.avatarImage} /> : <Text style={styles.avatarText}>{friend.name.charAt(0).toUpperCase()}</Text>}
      </View>
      <View style={styles.friendInfo}>
        <Text style={styles.friendName}>{friend.name}</Text>
        <Text style={styles.friendMeta}>{friend.email}</Text>
        <Text style={styles.friendMeta}>{friend.phone}</Text>
      </View>
      <View style={styles.statusPill}>
        <Text style={styles.statusText}>{friend.status === 'accepted' ? 'Aktiv' : 'Anfrage'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 16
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
  friendList: {
    gap: 12
  },
  friendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.cardMuted
  },
  avatar: {
    width: 48,
    height: 48,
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
    fontSize: 18,
    fontWeight: '900'
  },
  friendInfo: {
    flex: 1,
    gap: 2
  },
  friendName: {
    color: colors.navy,
    fontWeight: '900'
  },
  friendMeta: {
    color: colors.textSoft,
    fontSize: 12,
    fontWeight: '700'
  },
  statusPill: {
    backgroundColor: colors.greenSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  statusText: {
    color: colors.green,
    fontSize: 12,
    fontWeight: '900'
  },
  emptyText: {
    color: colors.muted,
    fontWeight: '700'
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
