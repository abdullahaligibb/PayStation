import * as Location from 'expo-location';
import { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { listRemoteFriendRequests, RemoteProfile, updateRemoteLocation } from '../services/supabaseData';
import { colors, radii, shadow } from '../theme';

const DEFAULT_REGION: Region = {
  latitude: 46.947,
  longitude: 7.4474,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02
};

export default function PayMapScreen({ onlineUserId }: { onlineUserId: string }) {
  const [friends, setFriends] = useState<RemoteProfile[]>([]);
  const [ownRegion, setOwnRegion] = useState<Region>(DEFAULT_REGION);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [loading, setLoading] = useState(false);

  const visibleFriends = useMemo(
    () => friends.filter(friend => friend.show_on_map && friend.latitude != null && friend.longitude != null),
    [friends]
  );

  const hiddenFriends = friends.length - visibleFriends.length;
  const mapRegion = visibleFriends[0]?.latitude && visibleFriends[0]?.longitude
    ? {
        latitude: (ownRegion.latitude + visibleFriends[0].latitude) / 2,
        longitude: (ownRegion.longitude + visibleFriends[0].longitude) / 2,
        latitudeDelta: Math.max(Math.abs(ownRegion.latitude - visibleFriends[0].latitude) * 3, 0.01),
        longitudeDelta: Math.max(Math.abs(ownRegion.longitude - visibleFriends[0].longitude) * 3, 0.01)
      }
    : ownRegion;

  const refreshFriends = async () => {
    const requests = await listRemoteFriendRequests(onlineUserId);
    setFriends(requests
      .filter(item => item.status === 'accepted')
      .map(item => item.requester_id === onlineUserId ? item.addressee : item.requester)
      .filter((profile): profile is RemoteProfile => Boolean(profile)));
  };

  useEffect(() => {
    refreshFriends().catch(() => setError('PayMap konnte nicht geladen werden.'));
  }, [onlineUserId]);

  const updateOwnLocation = async () => {
    setLoading(true);
    setError('');
    setSaved('');

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        setError('Standortzugriff wurde nicht erlaubt.');
        return;
      }

      const position = await Location.getCurrentPositionAsync({});
      const nextRegion = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01
      };

      setOwnRegion(nextRegion);
      await updateRemoteLocation(onlineUserId, position.coords.latitude, position.coords.longitude);
      setSaved('Dein Standort wurde für PayMap aktualisiert.');
      await refreshFriends();
    } catch (locationError) {
      const message = locationError instanceof Error ? locationError.message : 'Unbekannter Fehler';
      setError(`Standort konnte nicht aktualisiert werden: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.stack}>
      <Header title="PayMap" subtitle="Freunde mit Standortfreigabe anzeigen" />
      <View style={styles.mapCard}>
        <MapView style={styles.map} region={mapRegion} showsUserLocation showsMyLocationButton>
          <Marker coordinate={{ latitude: ownRegion.latitude, longitude: ownRegion.longitude }} title="Du">
            <View style={styles.selfMarker}>
              <Text style={styles.selfMarkerText}>Du</Text>
            </View>
          </Marker>
          {visibleFriends.map(friend => (
            <Marker
              key={friend.id}
              coordinate={{ latitude: friend.latitude!, longitude: friend.longitude! }}
              title={friend.name || friend.email}
              description={friend.location_updated_at ? new Date(friend.location_updated_at).toLocaleString('de-CH') : undefined}
            >
              <View style={styles.friendMarker}>
                {friend.avatar_url ? <Image source={{ uri: friend.avatar_url }} style={styles.markerImage} /> : <Text style={styles.friendMarkerText}>{(friend.name || friend.email).charAt(0).toUpperCase()}</Text>}
              </View>
            </Marker>
          ))}
        </MapView>
      </View>
      <AppCard>
        <Text style={styles.sectionTitle}>Standort teilen</Text>
        <Text style={styles.sectionCopy}>Aktiviere im Profil "Auf PayMap anzeigen". Danach kannst du hier deinen aktuellen Standort aktualisieren.</Text>
        <PrimaryButton onPress={updateOwnLocation}>{loading ? 'Aktualisiert...' : 'Meinen Standort aktualisieren'}</PrimaryButton>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {saved ? <Text style={styles.saved}>{saved}</Text> : null}
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Sichtbare Freunde</Text>
        {visibleFriends.length ? (
          <View style={styles.friendList}>
            {visibleFriends.map(friend => <MapFriendRow key={friend.id} friend={friend} />)}
          </View>
        ) : (
          <Text style={styles.emptyText}>Noch keine Freunde mit aktiver PayMap-Freigabe.</Text>
        )}
        {hiddenFriends > 0 ? <Text style={styles.hintText}>{hiddenFriends} Freund(e) teilen ihren Standort aktuell nicht.</Text> : null}
      </AppCard>
    </View>
  );
}

function MapFriendRow({ friend }: { friend: RemoteProfile }) {
  return (
    <View style={styles.friendRow}>
      <View style={styles.avatar}>
        {friend.avatar_url ? <Image source={{ uri: friend.avatar_url }} style={styles.avatarImage} /> : <Text style={styles.avatarText}>{(friend.name || friend.email).charAt(0).toUpperCase()}</Text>}
      </View>
      <View style={styles.friendInfo}>
        <Text style={styles.friendName}>{friend.name || friend.email}</Text>
        <Text style={styles.friendMeta}>Lat {friend.latitude?.toFixed(4)} · Lon {friend.longitude?.toFixed(4)}</Text>
        <Text style={styles.friendMeta}>{friend.location_updated_at ? new Date(friend.location_updated_at).toLocaleString('de-CH') : 'Noch nicht aktualisiert'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  mapCard: {
    height: 360,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.cardMuted,
    ...shadow
  },
  map: {
    flex: 1
  },
  selfMarker: {
    width: 46,
    height: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.navy,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center'
  },
  selfMarkerText: { color: colors.white, fontWeight: '900' },
  friendMarker: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.teal,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  markerImage: { width: '100%', height: '100%' },
  friendMarkerText: { color: colors.white, fontWeight: '900' },
  sectionTitle: { color: colors.navy, fontSize: 18, fontWeight: '900' },
  sectionCopy: { color: colors.textSoft, lineHeight: 20 },
  friendList: { gap: 12 },
  friendRow: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.cardMuted, borderRadius: radii.md, padding: 12 },
  avatar: { width: 46, height: 46, borderRadius: radii.pill, backgroundColor: colors.aqua, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { color: colors.navy, fontWeight: '900' },
  friendInfo: { flex: 1, gap: 2 },
  friendName: { color: colors.navy, fontWeight: '900' },
  friendMeta: { color: colors.textSoft, fontSize: 12, fontWeight: '700' },
  emptyText: { color: colors.muted, fontWeight: '700' },
  hintText: { color: colors.textSoft, fontWeight: '700', marginTop: 10 },
  error: { color: colors.red, fontWeight: '700' },
  saved: { color: colors.green, fontWeight: '700' }
});
