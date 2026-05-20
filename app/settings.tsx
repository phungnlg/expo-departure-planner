import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTripStore } from '@/store/tripStore';

export default function Settings() {
  const {
    walkToCarMin,
    carToSeatMin,
    lateAnnounceIntervalMin,
    setBuffers,
    setLateInterval,
  } = useTripStore();

  const [walk, setWalk] = useState(String(walkToCarMin));
  const [seat, setSeat] = useState(String(carToSeatMin));
  const [interval, setIntervalMin] = useState(String(lateAnnounceIntervalMin));

  const save = () => {
    setBuffers(Number(walk) || 0, Number(seat) || 0);
    setLateInterval(Number(interval) || 1);
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.section}>Personal buffers</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Walk to car (min)</Text>
        <TextInput value={walk} onChangeText={setWalk} keyboardType="number-pad" style={styles.input} />
        <Text style={styles.label}>Car to seat (min)</Text>
        <TextInput value={seat} onChangeText={setSeat} keyboardType="number-pad" style={styles.input} />
      </View>

      <Text style={styles.section}>Voice "you are X minutes late"</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Announce interval (1 - 15 min)</Text>
        <TextInput
          value={interval}
          onChangeText={setIntervalMin}
          keyboardType="number-pad"
          style={styles.input}
        />
      </View>

      <Pressable style={styles.cta} onPress={save}>
        <Text style={styles.ctaText}>Save</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, gap: 8 },
  section: { color: '#84F542', fontSize: 12, textTransform: 'uppercase', letterSpacing: 2, marginTop: 16 },
  card: { backgroundColor: '#111111', padding: 14, borderRadius: 12, gap: 8 },
  label: { color: '#9AA7C2', fontSize: 12 },
  input: { backgroundColor: '#000000', color: '#FFFFFF', padding: 12, borderRadius: 8, fontSize: 16 },
  cta: { backgroundColor: '#84F542', padding: 16, borderRadius: 12, marginTop: 16 },
  ctaText: { color: '#000000', fontWeight: '800', textAlign: 'center', fontSize: 16 },
});
