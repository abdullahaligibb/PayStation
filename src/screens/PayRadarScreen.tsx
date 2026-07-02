import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import { Friend, OpenAmount } from '../types';
import { colors, shadow } from '../theme';
import { chf } from '../utils/format';
import { buildRadarFriends } from '../utils/radar';

const MAX_RADIUS = 110;
const MIN_RADIUS = 40;
const MARKER_HALF = 16;

export default function PayRadarScreen({ friends, openAmounts }: { friends: Friend[]; openAmounts: OpenAmount[] }) {
  const radarFriends = buildRadarFriends(friends, openAmounts);
  const [active, setActive] = useState(true);
  return (
    <View style={styles.stack}>
      <Header title="PayRadar" subtitle="Freunde in der Nähe" />
      <View style={styles.toolbar}>
        <TouchableOpacity style={[styles.activePill, active ? styles.activePillOn : styles.activePillOff]} onPress={() => setActive(value => !value)}>
          <Text style={[styles.activePillText, active ? styles.activePillTextOn : styles.activePillTextOff]}>{active ? '📶 Aktiv' : 'Inaktiv'}</Text>
        </TouchableOpacity>
      </View>
      {active ? (
        <>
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
              <View style={[styles.marker, radarFriend.direction === 'receivable' ? styles.markerReceivable : radarFriend.direction === 'payable' ? styles.markerPayable : styles.markerSettled]}>
                <Text style={styles.markerText}>{radarFriend.friend.name.charAt(0)}</Text>
              </View>
              <Text style={styles.markerDistance}>{radarFriend.distanceMeters}m</Text>
            </View>
          );
        })}
        <View style={styles.legend}>
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: colors.green }]} />
            <Text style={styles.legendText}>Bekommt Geld</Text>
          </View>
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: colors.orange }]} />
            <Text style={styles.legendText}>Schuldet Geld</Text>
          </View>
        </View>
      </View>
      <AppCard>
        <Text style={styles.listTitle}>Alle in der Nähe</Text>
        {radarFriends.map(radarFriend => (
          <View key={radarFriend.friend.id} style={styles.listRow}>
            <View style={[styles.listAvatar, radarFriend.direction === 'receivable' ? styles.markerReceivable : radarFriend.direction === 'payable' ? styles.markerPayable : styles.markerSettled]}>
              <Text style={styles.markerText}>{radarFriend.friend.name.charAt(0)}</Text>
            </View>
            <View style={styles.listTexts}>
              <Text style={styles.listName}>{radarFriend.friend.name}</Text>
              <Text style={styles.listMeta}>{radarFriend.distanceMeters}m entfernt</Text>
            </View>
            <Text style={[styles.listAmount, radarFriend.direction === 'receivable' ? styles.amountReceivable : radarFriend.direction === 'payable' ? styles.amountPayable : styles.amountSettled]}>
              {radarFriend.direction === 'settled' ? 'beglichen' : `${radarFriend.direction === 'receivable' ? '+' : '-'} ${chf(radarFriend.amount)}`}
            </Text>
          </View>
        ))}
      </AppCard>
        </>
      ) : (
        <AppCard>
          <Text style={styles.offText}>PayRadar ist ausgeschaltet. Aktiviere es, um Freunde in der Nähe zu sehen.</Text>
        </AppCard>
      )}
      <Text style={styles.privacyText}>
        PayRadar verwendet deinen ungefähren Standort nur lokal auf diesem Gerät. Deine Position wird nicht gespeichert oder mit anderen geteilt.
      </Text>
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
  marker: { width: 32, height: 32, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'white' },
  markerReceivable: { backgroundColor: colors.green },
  markerPayable: { backgroundColor: colors.orange },
  markerSettled: { backgroundColor: colors.muted },
  markerText: { color: 'white', fontWeight: '900' },
  markerDistance: { marginTop: 2, color: colors.text, fontSize: 11, fontWeight: '700' },
  legend: { position: 'absolute', right: 12, bottom: 12, backgroundColor: 'white', borderRadius: 8, padding: 10, gap: 6 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 999 },
  legendText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  listTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginBottom: 6 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#EDF2F6' },
  listAvatar: { width: 36, height: 36, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  listTexts: { flex: 1 },
  listName: { color: colors.text, fontWeight: '800' },
  listMeta: { color: colors.muted, marginTop: 3, fontSize: 12 },
  listAmount: { fontWeight: '900' },
  amountReceivable: { color: colors.green },
  amountPayable: { color: colors.orange },
  amountSettled: { color: colors.muted },
  toolbar: { flexDirection: 'row', justifyContent: 'flex-end' },
  activePill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  activePillOn: { backgroundColor: colors.green },
  activePillOff: { backgroundColor: '#E8EEF4' },
  activePillText: { fontWeight: '800' },
  activePillTextOn: { color: 'white' },
  activePillTextOff: { color: colors.muted },
  offText: { color: colors.muted, fontWeight: '600', lineHeight: 20 },
  privacyText: { color: colors.muted, fontSize: 12, lineHeight: 18, paddingHorizontal: 4 }
});
