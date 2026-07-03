import { describe, expect, it } from 'vitest';
import type { Region } from 'react-native-maps';
import type { RemoteProfile } from '../src/services/supabaseData';
import type { Friend, OpenAmount } from '../src/types';
import { buildPayMapRadarFriends, getNearbyDebtFriends, getPayMapReceivableAmount, getPayMapRegion } from '../src/utils/payMap';

const ownRegion: Region = {
  latitude: 46.9605,
  longitude: 7.5133,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01
};

const localFriends: Friend[] = [{
  id: 'friend-gabriel',
  name: 'Gabriel',
  email: 'gabriel@example.ch',
  phone: '+41 79 111 22 33',
  status: 'accepted',
  createdAt: '2026-07-03T08:00:00.000Z'
}, {
  id: 'friend-mykyta',
  name: 'Mykyta',
  email: 'mykyta@example.ch',
  phone: '+41 79 444 55 66',
  status: 'accepted',
  createdAt: '2026-07-03T08:00:00.000Z'
}];

const remoteProfiles: RemoteProfile[] = [{
  id: 'profile-gabriel',
  name: 'Gabriel',
  email: 'gabriel@example.ch',
  phone: '+41 79 111 22 33',
  show_on_map: true,
  latitude: 46.9608,
  longitude: 7.5135,
  location_updated_at: '2026-07-03T08:10:00.000Z'
}, {
  id: 'profile-mykyta',
  name: 'Mykyta',
  email: 'mykyta@example.ch',
  phone: '+41 79 444 55 66',
  show_on_map: true,
  latitude: 46.965,
  longitude: 7.52,
  location_updated_at: '2026-07-03T08:10:00.000Z'
}];

const openAmounts: OpenAmount[] = [{
  id: 'open-gabriel',
  friendId: 'friend-gabriel',
  direction: 'receivable',
  amount: 12.5,
  reason: 'Mittagessen',
  status: 'open',
  createdAt: '2026-07-03T08:15:00.000Z'
}, {
  id: 'open-gabriel-paid',
  friendId: 'friend-gabriel',
  direction: 'receivable',
  amount: 99,
  reason: 'Schon bezahlt',
  status: 'paid',
  createdAt: '2026-07-03T08:15:00.000Z'
}, {
  id: 'open-mykyta-payable',
  friendId: 'friend-mykyta',
  direction: 'payable',
  amount: 20,
  reason: 'Kino',
  status: 'open',
  createdAt: '2026-07-03T08:15:00.000Z'
}];

describe('PayMap feature', () => {
  it('calculates open receivables for a visible friend', () => {
    expect(getPayMapReceivableAmount(remoteProfiles[0], localFriends, openAmounts)).toBe(12.5);
  });

  it('does not create a radar debt hit when the friend only has payable or paid amounts', () => {
    const radarFriends = buildPayMapRadarFriends({
      ownRegion,
      visibleFriends: [remoteProfiles[1]],
      localFriends,
      openAmounts
    });

    expect(radarFriends[0].receivableAmount).toBe(0);
    expect(getNearbyDebtFriends(radarFriends)).toEqual([]);
  });

  it('matches the PayMap radar snapshot', () => {
    const radarFriends = buildPayMapRadarFriends({
      ownRegion,
      visibleFriends: remoteProfiles,
      localFriends,
      openAmounts
    });

    expect({
      mapRegion: getPayMapRegion(ownRegion, remoteProfiles),
      radarFriends: radarFriends.map(item => ({
        name: item.friend.name,
        distanceMeters: item.distanceMeters,
        receivableAmount: item.receivableAmount
      })),
      nearbyDebtFriends: getNearbyDebtFriends(radarFriends).map(item => item.friend.name)
    }).toMatchSnapshot();
  });
});
