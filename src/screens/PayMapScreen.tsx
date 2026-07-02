import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { listRemoteFriendRequests, RemoteProfile, updateRemoteLocation } from '../services/supabaseData';
import { colors, radii, shadow } from '../theme';
import { Friend, OpenAmount } from '../types';
import { chf } from '../utils/format';

const DEFAULT_REGION: Region = {
  latitude: 46.947,
  longitude: 7.4474,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02
};

const RADAR_RADIUS_METERS = 250;
const notifiedDebtFriendIds = new Set<string>();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true
  })
});

export default function PayMapScreen({
  onlineUserId,
  localFriends,
  openAmounts,
  radarActive,
  onRadarActiveChange
}: {
  onlineUserId: string;
  localFriends: Friend[];
  openAmounts: OpenAmount[];
  radarActive: boolean;
  onRadarActiveChange: (value: boolean) => void;
}) {
  const [friends, setFriends] = useState<RemoteProfile[]>([]);
  const [ownRegion, setOwnRegion] = useState<Region | null>(null);
  const [notificationStatus, setNotificationStatus] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [loading, setLoading] = useState(false);
  const lastNotificationKey = useRef('');

  const visibleFriends = useMemo(
    () => friends.filter(friend => friend.show_on_map && friend.latitude != null && friend.longitude != null),
    [friends]
  );

  const radarFriends = useMemo(
    () => ownRegion
      ? visibleFriends
          .map(friend => ({
            friend,
            distanceMeters: Math.round(getDistanceMeters(ownRegion.latitude, ownRegion.longitude, friend.latitude!, friend.longitude!)),
            receivableAmount: getReceivableAmount(friend, localFriends, openAmounts)
          }))
          .sort((a, b) => a.distanceMeters - b.distanceMeters)
      : [],
    [ownRegion, visibleFriends, localFriends, openAmounts]
  );

  const nearbyFriends = radarFriends.filter(item => item.distanceMeters <= RADAR_RADIUS_METERS);
  const nearbyDebtFriends = nearbyFriends.filter(item => item.receivableAmount > 0);
  const hiddenFriends = friends.length - visibleFriends.length;
  const mapRegion = getMapRegion(ownRegion, visibleFriends);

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

  useEffect(() => {
    updateOwnLocation(false).catch(() => undefined);
  }, [onlineUserId]);

  useEffect(() => {
    if (!radarActive || !nearbyDebtFriends.length) {
      setNotificationStatus(radarActive ? 'Keine Freunde in der Nähe, die dir Geld schulden.' : 'PayMap Radar ist aus.');
      return;
    }

    const nearest = nearbyDebtFriends[0];
    const notificationKey = nearest.friend.id;
    const friendLabel = nearest.friend.name || nearest.friend.email;

    if (lastNotificationKey.current === notificationKey || notifiedDebtFriendIds.has(notificationKey)) {
      setNotificationStatus(`${friendLabel} ist nah und schuldet dir ${chf(nearest.receivableAmount)}. Hinweis wurde bereits gesendet.`);
      return;
    }

    const sendNotification = async () => {
      const allowed = await ensureNotificationPermission();

      if (!allowed) {
        setNotificationStatus('Benachrichtigungen sind nicht erlaubt.');
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'PayMap Radar',
          body: `${friendLabel} ist ${nearest.distanceMeters}m entfernt und schuldet dir ${chf(nearest.receivableAmount)}.`,
          data: { screen: 'paymap', friendId: nearest.friend.id }
        },
        trigger: null
      });

      lastNotificationKey.current = notificationKey;
      notifiedDebtFriendIds.add(notificationKey);
      setNotificationStatus(`Radar-Hinweis für ${friendLabel} gesendet.`);
    };

    sendNotification().catch(() => setNotificationStatus('Radar-Benachrichtigung konnte nicht gesendet werden.'));
  }, [nearbyDebtFriends, radarActive]);

  const updateOwnLocation = async (showSuccess = true) => {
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
      if (showSuccess) {
        setSaved('Dein Standort wurde für PayMap aktualisiert.');
      }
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
      <Header title="PayMap" subtitle="Karte, Standortfreigabe und Radar" />
      <View style={styles.mapCard}>
        <MapView style={styles.map} region={mapRegion} showsUserLocation showsMyLocationButton>
          {ownRegion ? (
            <Marker coordinate={{ latitude: ownRegion.latitude, longitude: ownRegion.longitude }} title="Du">
              <View style={styles.selfMarker}>
                <Text style={styles.selfMarkerText}>Du</Text>
              </View>
            </Marker>
          ) : null}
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
        <View style={styles.radarHeader}>
          <View style={styles.radarTitleBlock}>
            <Text style={styles.sectionTitle}>PayMap Radar</Text>
            <Text style={styles.sectionCopy}>Benachrichtigt dich, wenn sichtbare Freunde in deiner Nähe sind und dir Geld schulden.</Text>
          </View>
          <TouchableOpacity
            style={[styles.activePill, radarActive ? styles.activePillOn : styles.activePillOff]}
            onPress={() => onRadarActiveChange(!radarActive)}
          >
            <Text style={[styles.activePillText, radarActive ? styles.activePillTextOn : styles.activePillTextOff]}>{radarActive ? 'Aktiv' : 'Aus'}</Text>
          </TouchableOpacity>
        </View>
        {notificationStatus ? <Text style={styles.notificationStatus}>{notificationStatus}</Text> : null}
        {ownRegion ? (
          <View style={styles.radarList}>
            {radarFriends.length ? radarFriends.slice(0, 4).map(item => <RadarFriendRow key={item.friend.id} item={item} />) : <Text style={styles.emptyText}>Keine sichtbaren Freunde für Radar.</Text>}
          </View>
        ) : (
          <Text style={styles.emptyText}>Aktualisiere deinen Standort, damit Radar starten kann.</Text>
        )}
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Standort teilen</Text>
        <Text style={styles.sectionCopy}>Aktiviere im Profil "Auf PayMap anzeigen". Danach kannst du hier deinen aktuellen Standort aktualisieren.</Text>
        <PrimaryButton onPress={() => updateOwnLocation()}>{loading ? 'Aktualisiert...' : 'Meinen Standort aktualisieren'}</PrimaryButton>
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

function RadarFriendRow({ item }: { item: { friend: RemoteProfile; distanceMeters: number; receivableAmount: number } }) {
  const inRange = item.distanceMeters <= RADAR_RADIUS_METERS;
  const hasDebt = item.receivableAmount > 0;

  return (
    <View style={[styles.radarRow, inRange && hasDebt && styles.radarRowActive]}>
      <View style={[styles.radarDot, inRange && hasDebt ? styles.radarDotActive : styles.radarDotMuted]} />
      <View style={styles.friendInfo}>
        <Text style={styles.friendName}>{item.friend.name || item.friend.email}</Text>
        <Text style={styles.friendMeta}>{item.distanceMeters}m entfernt</Text>
        <Text style={styles.friendMeta}>{hasDebt ? `Schuldet dir ${chf(item.receivableAmount)}` : 'Keine offene Schuld an dich'}</Text>
      </View>
      <Text style={[styles.radarBadge, inRange && hasDebt ? styles.radarBadgeActive : styles.radarBadgeMuted]}>{inRange && hasDebt ? 'Hinweis' : 'Still'}</Text>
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
        <Text style={styles.friendMeta}>Lat {friend.latitude?.toFixed(4)} - Lon {friend.longitude?.toFixed(4)}</Text>
        <Text style={styles.friendMeta}>{friend.location_updated_at ? new Date(friend.location_updated_at).toLocaleString('de-CH') : 'Noch nicht aktualisiert'}</Text>
      </View>
    </View>
  );
}

function getReceivableAmount(profile: RemoteProfile, localFriends: Friend[], openAmounts: OpenAmount[]) {
  const localFriend = localFriends.find(friend => {
    const sameEmail = friend.email.toLowerCase() === profile.email.toLowerCase();
    const samePhone = friend.phone.trim() === profile.phone.trim();
    return sameEmail || samePhone;
  });

  if (!localFriend) return 0;

  return openAmounts
    .filter(item => item.friendId === localFriend.id && item.status === 'open' && item.direction === 'receivable')
    .reduce((total, item) => total + item.amount, 0);
}

function getMapRegion(ownRegion: Region | null, visibleFriends: RemoteProfile[]): Region {
  if (!ownRegion && visibleFriends[0]?.latitude && visibleFriends[0]?.longitude) {
    return {
      latitude: visibleFriends[0].latitude,
      longitude: visibleFriends[0].longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01
    };
  }

  if (!ownRegion) return DEFAULT_REGION;

  const coordinates = [
    { latitude: ownRegion.latitude, longitude: ownRegion.longitude },
    ...visibleFriends.map(friend => ({ latitude: friend.latitude!, longitude: friend.longitude! }))
  ];
  const minLatitude = Math.min(...coordinates.map(item => item.latitude));
  const maxLatitude = Math.max(...coordinates.map(item => item.latitude));
  const minLongitude = Math.min(...coordinates.map(item => item.longitude));
  const maxLongitude = Math.max(...coordinates.map(item => item.longitude));

  return {
    latitude: (minLatitude + maxLatitude) / 2,
    longitude: (minLongitude + maxLongitude) / 2,
    latitudeDelta: Math.max((maxLatitude - minLatitude) * 2.4, 0.01),
    longitudeDelta: Math.max((maxLongitude - minLongitude) * 2.4, 0.01)
  };
}

function getDistanceMeters(startLatitude: number, startLongitude: number, endLatitude: number, endLongitude: number) {
  const earthRadiusMeters = 6371000;
  const startLatRad = toRadians(startLatitude);
  const endLatRad = toRadians(endLatitude);
  const deltaLatRad = toRadians(endLatitude - startLatitude);
  const deltaLonRad = toRadians(endLongitude - startLongitude);
  const haversine = Math.sin(deltaLatRad / 2) ** 2
    + Math.cos(startLatRad) * Math.cos(endLatRad) * Math.sin(deltaLonRad / 2) ** 2;

  return earthRadiusMeters * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function toRadians(value: number) {
  return value * Math.PI / 180;
}

async function ensureNotificationPermission() {
  const currentPermission = await Notifications.getPermissionsAsync();

  if (currentPermission.granted) return true;

  const requestedPermission = await Notifications.requestPermissionsAsync();
  return requestedPermission.granted;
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
  radarHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  radarTitleBlock: { flex: 1, gap: 4 },
  activePill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.pill },
  activePillOn: { backgroundColor: colors.aqua },
  activePillOff: { backgroundColor: '#E8EEF4' },
  activePillText: { fontWeight: '800' },
  activePillTextOn: { color: colors.teal },
  activePillTextOff: { color: colors.muted },
  notificationStatus: { color: colors.textSoft, fontSize: 12, fontWeight: '700' },
  radarList: { gap: 10 },
  radarRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radii.md, backgroundColor: colors.cardMuted },
  radarRowActive: { backgroundColor: colors.greenSoft },
  radarDot: { width: 12, height: 12, borderRadius: radii.pill },
  radarDotActive: { backgroundColor: colors.green },
  radarDotMuted: { backgroundColor: colors.muted },
  radarBadge: { fontSize: 12, fontWeight: '900' },
  radarBadgeActive: { color: colors.green },
  radarBadgeMuted: { color: colors.muted },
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
