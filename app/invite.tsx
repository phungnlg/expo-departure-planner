import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTripStore } from '@/store/tripStore';

export default function InviteReceived() {
  const { pendingInvite, setPendingInvite } = useTripStore();

  if (!pendingInvite) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>No invite payload found.</Text>
      </View>
    );
  }

  const arriveAt = new Date(pendingInvite.arrivalUnix * 1000);

  const accept = () => {
    router.replace({
      pathname: '/plan',
      params: {
        prefillName: pendingInvite.destinationName,
        prefillPlaceId: pendingInvite.destinationPlaceId,
        prefillArrival: String(pendingInvite.arrivalUnix),
      },
    });
    setPendingInvite(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.banner}>Invite received</Text>
      <Text style={styles.from}>{pendingInvite.inviterName} wants to meet you at</Text>
      <Text style={styles.dest}>{pendingInvite.destinationName}</Text>
      <Text style={styles.time}>
        by {arriveAt.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
      </Text>

      <Pressable style={styles.cta} onPress={accept}>
        <Text style={styles.ctaText}>Plan my arrival</Text>
      </Pressable>
      <Pressable
        style={styles.dismiss}
        onPress={() => {
          setPendingInvite(null);
          router.back();
        }}
      >
        <Text style={styles.dismissText}>Not right now</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 8, justifyContent: 'center' },
  banner: { color: '#84F542', fontSize: 12, textTransform: 'uppercase', letterSpacing: 2 },
  from: { color: '#9AA7C2', fontSize: 14 },
  dest: { color: '#FFFFFF', fontSize: 28, fontWeight: '700' },
  time: { color: '#9AA7C2', fontSize: 14 },
  cta: { backgroundColor: '#84F542', padding: 16, borderRadius: 12, marginTop: 24 },
  ctaText: { color: '#000000', fontWeight: '800', textAlign: 'center', fontSize: 16 },
  dismiss: { padding: 12 },
  dismissText: { color: '#9AA7C2', textAlign: 'center' },
  empty: { color: '#9AA7C2', textAlign: 'center', fontStyle: 'italic' },
});
