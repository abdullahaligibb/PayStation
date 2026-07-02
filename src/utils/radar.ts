import { Friend, OpenAmount } from '../types';

export type RadarDirection = 'receivable' | 'payable' | 'settled';

export interface RadarFriend {
  friend: Friend;
  distanceMeters: number;
  angleDeg: number;
  direction: RadarDirection;
  amount: number;
}

// Deterministischer Hash, damit simulierte Position pro Freund stabil bleibt.
function hashId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function buildRadarFriends(friends: Friend[], openAmounts: OpenAmount[]): RadarFriend[] {
  return friends
    .map(friend => {
      const hash = hashId(friend.id);
      const net = openAmounts
        .filter(item => item.friendId === friend.id && item.status === 'open')
        .reduce((total, item) => total + (item.direction === 'receivable' ? item.amount : -item.amount), 0);
      const direction: RadarDirection = net > 0 ? 'receivable' : net < 0 ? 'payable' : 'settled';
      return {
        friend,
        distanceMeters: 50 + (hash % 850),
        angleDeg: hash % 360,
        direction,
        amount: Math.abs(net)
      };
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}
