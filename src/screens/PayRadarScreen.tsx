import { StyleSheet, Text, View } from 'react-native';
import Header from '../components/Header';
import { Friend, OpenAmount } from '../types';
import { colors, shadow } from '../theme';
import { buildRadarFriends } from '../utils/radar';

const MAX_RADIUS = 110;
const MIN_RADIUS = 40;
const MARKER_HALF = 16;

export default function PayRadarScreen({ friends, openAmounts }: { friends: Friend[]; openAmounts: OpenAmount[] }) {
  const radarFriends = buildRadarFriends(friends, openAmounts);
  return (
    <View style={styles.stack}>
      <Header title="PayRadar" subtitle="Freunde in der Nähe" />
      <View style={styles.radarCard}>
        <View style={styles.ringOuter}>
          <View style={styles.ringMiddle}>
            <View style={styles.ringInner}>
              <View style={styles.userDot} />
            </View>
          </View>
        </View>
        {radarFriends.map(radarFriend => {
          const radius = MIN_RADIUS + ((radarFriend.distanceMeters - 50) / 850) * (MAX_RADIUS - MIN_RADIUS);
          const rad = (radarFriend.angleDeg * Math.PI) / 180;
          const offsetX = Math.cos(rad) * radius;
          const offsetY = Math.sin(rad) * radius;
          return (
            <View key={radarFriend.friend.id} style={[styles.markerWrap, { transform: [{ translateX: offsetX - MARKER_HALF }, { translateY: offsetY - MARKER_HALF }] }]}>
              <View style={styles.marker}>
                <Text style={styles.markerText}>{radarFriend.friend.name.charAt(0)}</Text>
              </View>
              <Text style={styles.markerDistance}>{radarFriend.distanceMeters}m</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  radarCard: { height: 280, backgroundColor: '#E9EEF3', borderRadius: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...shadow },
  ringOuter: { width: 240, height: 240, borderRadius: 999, borderWidth: 1, borderColor: '#C7D3DE', alignItems: 'center', justifyContent: 'center' },
  ringMiddle: { width: 160, height: 160, borderRadius: 999, borderWidth: 1, borderColor: '#C7D3DE', alignItems: 'center', justifyContent: 'center' },
  ringInner: { width: 80, height: 80, borderRadius: 999, borderWidth: 1, borderColor: '#C7D3DE', alignItems: 'center', justifyContent: 'center' },
  userDot: { width: 18, height: 18, borderRadius: 999, backgroundColor: colors.navy, borderWidth: 3, borderColor: 'white' },
  markerWrap: { position: 'absolute', left: '50%', top: '50%', width: 32, alignItems: 'center' },
  marker: { width: 32, height: 32, borderRadius: 999, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'white' },
  markerText: { color: 'white', fontWeight: '900' },
  markerDistance: { marginTop: 2, color: colors.text, fontSize: 11, fontWeight: '700' }
});
