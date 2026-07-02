import { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { listRemoteFriendRequests, RemoteFriendRequest, RemoteProfile, respondToRemoteFriendRequest, searchRemoteProfiles, sendRemoteFriendRequest } from '../services/supabaseData';
import { AppData } from '../types';
import { colors, radii } from '../theme';

export default function FriendsScreen({
  data,
  onlineUserId,
  onAddFriend
}: {
  data: AppData;
  onlineUserId: string;
  onAddFriend: (friend: { name: string; email: string; phone: string; avatarUri?: string }) => boolean;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<RemoteProfile[]>([]);
  const [searched, setSearched] = useState(false);
  const [requests, setRequests] = useState<RemoteFriendRequest[]>([]);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [loading, setLoading] = useState(false);

  const incomingRequests = useMemo(
    () => requests.filter(item => item.status === 'pending' && item.addressee_id === onlineUserId),
    [onlineUserId, requests]
  );

  const outgoingRequests = useMemo(
    () => requests.filter(item => item.status === 'pending' && item.requester_id === onlineUserId),
    [onlineUserId, requests]
  );

  const acceptedFriends = useMemo(
    () => requests
      .filter(item => item.status === 'accepted')
      .map(item => item.requester_id === onlineUserId ? item.addressee : item.requester)
      .filter((profile): profile is RemoteProfile => Boolean(profile)),
    [onlineUserId, requests]
  );

  const refreshRequests = async () => {
    const nextRequests = await listRemoteFriendRequests(onlineUserId);
    setRequests(nextRequests);

    nextRequests
      .filter(item => item.status === 'accepted')
      .forEach(item => {
        const friend = item.requester_id === onlineUserId ? item.addressee : item.requester;

        if (friend) {
          onAddFriend({ name: friend.name, email: friend.email, phone: friend.phone, avatarUri: friend.avatar_url ?? undefined });
        }
      });
  };

  useEffect(() => {
    refreshRequests().catch(() => setError('Freunde konnten nicht geladen werden.'));
  }, [onlineUserId]);

  const handleSearch = async () => {
    if (!data.user.profileComplete) {
      setError('Bitte richte zuerst dein eigenes Profil ein.');
      setSaved('');
      return;
    }

    setLoading(true);
    setError('');
    setSaved('');
    setSearched(false);

    try {
      setResults(await searchRemoteProfiles(query, onlineUserId));
      setSearched(true);
    } catch (searchError) {
      const message = searchError instanceof Error ? searchError.message : 'Unbekannter Fehler';
      setError(`Suche fehlgeschlagen: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (profile: RemoteProfile) => {
    setError('');
    setSaved('');

    try {
      await sendRemoteFriendRequest(onlineUserId, profile.id);
      setSaved(`Anfrage an ${profile.name || profile.email} gesendet.`);
      await refreshRequests();
    } catch {
      setError('Anfrage konnte nicht gesendet werden oder existiert bereits.');
    }
  };

  const handleRespond = async (requestId: string, status: 'accepted' | 'rejected') => {
    setError('');
    setSaved('');

    try {
      await respondToRemoteFriendRequest(requestId, status);
      setSaved(status === 'accepted' ? 'Freundschaft angenommen.' : 'Anfrage abgelehnt.');
      await refreshRequests();
    } catch {
      setError('Antwort konnte nicht gespeichert werden.');
    }
  };

  return (
    <View style={styles.stack}>
      <Header title="Freunde" subtitle="Echte Freundschaften über Supabase verwalten" />
      <AppCard>
        <Text style={styles.sectionTitle}>Person suchen</Text>
        <Text style={styles.sectionCopy}>Suche nach Name, E-Mail oder Telefonnummer. Nur registrierte PayStation-Nutzer können gefunden werden.</Text>
        <TextInput style={styles.input} value={query} onChangeText={setQuery} autoCapitalize="none" placeholder="name@mail.ch oder Telefonnummer" />
        <PrimaryButton onPress={handleSearch}>{loading ? 'Suche läuft...' : 'Suchen'}</PrimaryButton>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {saved ? <Text style={styles.saved}>{saved}</Text> : null}
        {searched && !results.length ? <Text style={styles.emptyText}>Kein Nutzer gefunden. Der andere Account muss zuerst sein Profil speichern.</Text> : null}
        <View style={styles.friendList}>
          {results.map(profile => <ProfileResult key={profile.id} profile={profile} onSend={() => handleSendRequest(profile)} />)}
        </View>
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Eingehende Anfragen</Text>
        {incomingRequests.length ? (
          <View style={styles.friendList}>
            {incomingRequests.map(request => request.requester ? (
              <RequestRow key={request.id} profile={request.requester} onAccept={() => handleRespond(request.id, 'accepted')} onReject={() => handleRespond(request.id, 'rejected')} />
            ) : null)}
          </View>
        ) : (
          <Text style={styles.emptyText}>Keine offenen Anfragen.</Text>
        )}
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Gesendete Anfragen</Text>
        {outgoingRequests.length ? (
          <View style={styles.friendList}>
            {outgoingRequests.map(request => request.addressee ? <FriendRow key={request.id} profile={request.addressee} status="Anfrage gesendet" /> : null)}
          </View>
        ) : (
          <Text style={styles.emptyText}>Keine gesendeten Anfragen.</Text>
        )}
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Deine Freunde</Text>
        {acceptedFriends.length ? (
          <View style={styles.friendList}>
            {acceptedFriends.map(friend => <FriendRow key={friend.id} profile={friend} status={friend.show_on_map ? 'PayMap aktiv' : 'PayMap aus'} />)}
          </View>
        ) : (
          <Text style={styles.emptyText}>Noch keine akzeptierten Freunde.</Text>
        )}
      </AppCard>
    </View>
  );
}

function ProfileResult({ profile, onSend }: { profile: RemoteProfile; onSend: () => void }) {
  return (
    <View style={styles.friendRow}>
      <Avatar profile={profile} />
      <View style={styles.friendInfo}>
        <Text style={styles.friendName}>{profile.name || 'Ohne Name'}</Text>
        <Text style={styles.friendMeta}>{profile.email}</Text>
        <Text style={styles.friendMeta}>{profile.phone}</Text>
      </View>
      <View style={styles.actionSlot}>
        <PrimaryButton onPress={onSend}>Anfragen</PrimaryButton>
      </View>
    </View>
  );
}

function RequestRow({ profile, onAccept, onReject }: { profile: RemoteProfile; onAccept: () => void; onReject: () => void }) {
  return (
    <View style={styles.requestCard}>
      <FriendRow profile={profile} status="Möchte dich hinzufügen" />
      <View style={styles.requestActions}>
        <PrimaryButton onPress={onAccept}>Annehmen</PrimaryButton>
        <PrimaryButton variant="secondary" onPress={onReject}>Ablehnen</PrimaryButton>
      </View>
    </View>
  );
}

function FriendRow({ profile, status }: { profile: RemoteProfile; status: string }) {
  return (
    <View style={styles.friendRow}>
      <Avatar profile={profile} />
      <View style={styles.friendInfo}>
        <Text style={styles.friendName}>{profile.name || 'Ohne Name'}</Text>
        <Text style={styles.friendMeta}>{profile.email}</Text>
        <Text style={styles.friendMeta}>{profile.phone}</Text>
        <View style={styles.statusPill}>
          <Text style={styles.statusText}>{status}</Text>
        </View>
      </View>
    </View>
  );
}

function Avatar({ profile }: { profile: RemoteProfile }) {
  return (
    <View style={styles.avatar}>
      {profile.avatar_url ? <Image source={{ uri: profile.avatar_url }} style={styles.avatarImage} /> : <Text style={styles.avatarText}>{(profile.name || profile.email).charAt(0).toUpperCase()}</Text>}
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
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.cardMuted
  },
  requestCard: {
    gap: 10
  },
  requestActions: {
    flexDirection: 'row',
    gap: 10
  },
  actionSlot: {
    width: 112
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
    alignSelf: 'flex-start',
    backgroundColor: colors.greenSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 6,
    maxWidth: '100%'
  },
  statusText: {
    color: colors.green,
    fontSize: 12,
    fontWeight: '900',
    flexShrink: 1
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
