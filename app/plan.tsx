import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { autocomplete, AutocompleteSuggestion, placeDetail } from '@/services/googlePlaces';
import { fetchDriveTime } from '@/services/googleDirections';
import { computeDepartureUnix } from '@/services/departure';
import { useTripStore } from '@/store/tripStore';

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY ?? '';

export default function Plan() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [arrivalIso, setArrivalIso] = useState(defaultArrivalIso());
  const sessionToken = useRef(`sess_${Date.now()}`);
  const { walkToCarMin, carToSeatMin, recordTrip } = useTripStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const id = setTimeout(async () => {
      try {
        const list = await autocomplete(query, API_KEY, sessionToken.current);
        setSuggestions(list);
      } catch {
        setSuggestions([]);
      }
    }, 200);
    return () => clearTimeout(id);
  }, [query]);

  const arrivalUnix = useMemo(() => Math.floor(new Date(arrivalIso).getTime() / 1000), [arrivalIso]);

  const onPick = async (s: AutocompleteSuggestion) => {
    setLoading(true);
    try {
      const detail = await placeDetail(s.placeId, API_KEY, sessionToken.current);
      const drive = await fetchDriveTime({
        origin: { lat: 37.7749, lng: -122.4194 },
        destination: { lat: detail.lat, lng: detail.lng },
        apiKey: API_KEY,
        departureUnix: Math.floor(Date.now() / 1000),
      });
      const departureUnix = computeDepartureUnix({
        arrivalUnix,
        driveDurationSec: drive.durationInTrafficSec,
        buffer: { walkToCarMin, carToSeatMin },
      });
      recordTrip({
        id: `t_${Date.now()}`,
        destination: { placeId: s.placeId, name: s.primary, lat: detail.lat, lng: detail.lng },
        arrivalUnix,
        driveDurationSec: drive.durationInTrafficSec,
        departureUnix,
        createdAt: Date.now(),
      });
      router.push({
        pathname: '/countdown',
        params: {
          name: s.primary,
          lat: String(detail.lat),
          lng: String(detail.lng),
          placeId: detail.placeId,
          arrival: String(arrivalUnix),
          departure: String(departureUnix),
          drive: String(drive.durationInTrafficSec),
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.label}>Where are you going?</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Coffee shop, meeting, airport..."
        placeholderTextColor="#5A6886"
        style={styles.input}
      />

      {suggestions.map((s) => (
        <Pressable key={s.placeId} style={styles.suggestion} onPress={() => onPick(s)}>
          <Text style={styles.suggestionPrimary}>{s.primary}</Text>
          <Text style={styles.suggestionSecondary}>{s.secondary}</Text>
        </Pressable>
      ))}

      <Text style={styles.label}>When do you need to arrive?</Text>
      <TextInput
        value={arrivalIso}
        onChangeText={setArrivalIso}
        style={styles.input}
        placeholder="2026-05-21T15:30:00"
        placeholderTextColor="#5A6886"
      />

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Buffers</Text>
        <Text style={styles.cardValue}>
          {walkToCarMin}m walk to car + {carToSeatMin}m car to seat
        </Text>
      </View>

      {loading && <Text style={styles.loading}>Calculating live drive time...</Text>}
    </ScrollView>
  );
}

function defaultArrivalIso(): string {
  const d = new Date(Date.now() + 90 * 60 * 1000);
  d.setSeconds(0, 0);
  return d.toISOString().slice(0, 16);
}

const styles = StyleSheet.create({
  scroll: { padding: 20, gap: 10 },
  label: { color: '#9AA7C2', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginTop: 8 },
  input: {
    backgroundColor: '#111111',
    color: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    fontSize: 16,
  },
  suggestion: { backgroundColor: '#111111', padding: 12, borderRadius: 10 },
  suggestionPrimary: { color: '#FFFFFF', fontWeight: '600' },
  suggestionSecondary: { color: '#9AA7C2', fontSize: 12, marginTop: 2 },
  card: { backgroundColor: '#111111', padding: 14, borderRadius: 12, marginTop: 12, gap: 4 },
  cardLabel: { color: '#9AA7C2', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },
  cardValue: { color: '#FFFFFF', fontSize: 15 },
  loading: { color: '#84F542', marginTop: 12 },
});
