import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTripStore } from '@/store/tripStore';

export default function Home() {
  const { history, walkToCarMin, carToSeatMin } = useTripStore();

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.brand}>Late Wife</Text>
      <Text style={styles.tag}>Departure planning, on time, every time.</Text>

      <Link href="/plan" asChild>
        <Pressable style={styles.cta}>
          <Text style={styles.ctaText}>Plan a new trip</Text>
        </Pressable>
      </Link>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Personal buffers</Text>
        <Text style={styles.cardValue}>
          {walkToCarMin}m walk + {carToSeatMin}m settle
        </Text>
        <Link href="/settings" asChild>
          <Pressable>
            <Text style={styles.link}>Adjust in Settings -&gt;</Text>
          </Pressable>
        </Link>
      </View>

      <Text style={styles.section}>Recent trips</Text>
      {history.length === 0 && <Text style={styles.empty}>No trips yet.</Text>}
      {history.map((t) => (
        <View key={t.id} style={styles.trip}>
          <Text style={styles.tripDest}>{t.destination.name}</Text>
          <Text style={styles.tripMeta}>
            Arrive {new Date(t.arrivalUnix * 1000).toLocaleString()} - drive {Math.round(t.driveDurationSec / 60)}m
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, gap: 14 },
  brand: { color: '#84F542', fontSize: 36, fontWeight: '900', letterSpacing: -1 },
  tag: { color: '#9AA7C2', fontSize: 14 },
  cta: { backgroundColor: '#84F542', padding: 16, borderRadius: 12, marginTop: 8 },
  ctaText: { color: '#000000', fontWeight: '800', textAlign: 'center', fontSize: 16 },
  card: { backgroundColor: '#111111', padding: 16, borderRadius: 12, marginTop: 8, gap: 4 },
  cardLabel: { color: '#9AA7C2', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },
  cardValue: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  link: { color: '#84F542', fontSize: 13, marginTop: 4 },
  section: { color: '#9AA7C2', fontSize: 12, marginTop: 16, textTransform: 'uppercase', letterSpacing: 1 },
  empty: { color: '#5A6886', fontStyle: 'italic' },
  trip: { backgroundColor: '#111111', padding: 14, borderRadius: 10 },
  tripDest: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  tripMeta: { color: '#9AA7C2', fontSize: 12, marginTop: 2 },
});
