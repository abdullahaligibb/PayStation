import type { Region } from 'react-native-maps';
import type { Friend, OpenAmount } from '../types';
import type { RemoteProfile } from '../services/supabaseData';

export const DEFAULT_PAYMAP_REGION: Region = {
  latitude: 46.947,
  longitude: 7.4474,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02
};

export const PAYMAP_RADAR_RADIUS_METERS = 250;

export interface PayMapRadarFriend {
  friend: RemoteProfile;
  distanceMeters: number;
  receivableAmount: number;
}

export function getPayMapReceivableAmount(profile: RemoteProfile, localFriends: Friend[], openAmounts: OpenAmount[]) {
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

export function getPayMapRegion(ownRegion: Region | null, visibleFriends: RemoteProfile[]): Region {
  if (!ownRegion && visibleFriends[0]?.latitude && visibleFriends[0]?.longitude) {
    return {
      latitude: visibleFriends[0].latitude,
      longitude: visibleFriends[0].longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01
    };
  }

  if (!ownRegion) return DEFAULT_PAYMAP_REGION;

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

export function getDistanceMeters(startLatitude: number, startLongitude: number, endLatitude: number, endLongitude: number) {
  const earthRadiusMeters = 6371000;
  const startLatRad = toRadians(startLatitude);
  const endLatRad = toRadians(endLatitude);
  const deltaLatRad = toRadians(endLatitude - startLatitude);
  const deltaLonRad = toRadians(endLongitude - startLongitude);
  const haversine = Math.sin(deltaLatRad / 2) ** 2
    + Math.cos(startLatRad) * Math.cos(endLatRad) * Math.sin(deltaLonRad / 2) ** 2;

  return earthRadiusMeters * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function buildPayMapRadarFriends({
  ownRegion,
  visibleFriends,
  localFriends,
  openAmounts
}: {
  ownRegion: Region | null;
  visibleFriends: RemoteProfile[];
  localFriends: Friend[];
  openAmounts: OpenAmount[];
}): PayMapRadarFriend[] {
  if (!ownRegion) return [];

  return visibleFriends
    .map(friend => ({
      friend,
      distanceMeters: Math.round(getDistanceMeters(ownRegion.latitude, ownRegion.longitude, friend.latitude!, friend.longitude!)),
      receivableAmount: getPayMapReceivableAmount(friend, localFriends, openAmounts)
    }))
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

export function getNearbyDebtFriends(radarFriends: PayMapRadarFriend[]) {
  return radarFriends.filter(item => item.distanceMeters <= PAYMAP_RADAR_RADIUS_METERS && item.receivableAmount > 0);
}

function toRadians(value: number) {
  return value * Math.PI / 180;
}
