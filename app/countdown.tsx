import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import {
  computeCountdown,
  formatCountdown,
} from '@/services/departure';
import {
  makeLateAnnouncer,
  speakDepartureNow,
  cancelVoice,
} from '@/services/voiceAlerts';
import { buildMeetupLink, preWrittenMessage } from '@/services/dynamicLinks';
import { openNativeNavigation } from '@/services/nativeMaps';
import { useTripStore } from '@/store/tripStore';

export default function Countdown() {
  const params = useLocalSearchParams<{
    name: string;
    lat: string;
    lng: string;
    placeId: string;
    arrival: string;
    departure: string;
    drive: string;
  }>();
  const departureUnix = Number(params.departure);
  const arrivalUnix = Number(params.arrival);
  const driveSec = Number(params.drive);
  const lat = Number(params.lat);
  const lng = Number(params.lng);
  const lateAnnounceIntervalMin = useTripStore((s) => s.lateAnnounceIntervalMin);

  const [now, setNow] = useState(Date.now());
  const announcedDepartureRef = useRef(false);
  const lateAnnouncerRef = useRef<((nowMs: number) => void) | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => {
      clearInterval(id);
      cancelVoice();
    };
  }, []);

  const state = useMemo(() => computeCountdown(departureUnix, now), [departureUnix, now]);

  useEffect(() => {
    if (!announcedDepartureRef.current && state.remainingSec === 0 && !state.isOverdue) {
      speakDepartureNow(params.name);
      announcedDepartureRef.current = true;
    }
    if (state.isOverdue) {
      if (!lateAnnouncerRef.current) {
        lateAnnouncerRef.current = makeLateAnnouncer({
          intervalMin: lateAnnounceIntervalMin,
          startedAt: departureUnix * 1000,
          destinationName: params.name,
        });
      }
      lateAnnouncerRef.current(now);
    }
  }, [state, params.name, lateAnnounceIntervalMin, departureUnix, now]);

  const meetupLink = buildMeetupLink({
    destinationPlaceId: params.placeId,
    destinationName: params.name,
    arrivalUnix,
    inviterName: 'You',
  });

  const shareInvite = async () => {
    await Share.share({
      message: preWrittenMessage({
        destinationPlaceId: params.placeId,
        destinationName: params.name,
        arrivalUnix,
        inviterName: 'You',
      }),
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.destLabel}>Heading to</Text>
      <Text style={styles.destName}>{params.name}</Text>
      <Text style={styles.arrival}>
        Arrive by {new Date(arrivalUnix * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
      </Text>

      <View style={[styles.countBox, state.isOverdue && styles.countBoxLate]}>
        <Text style={[styles.count, state.isOverdue && styles.countLate]}>
          {formatCountdown(state)}
        </Text>
        <Text style={styles.countLabel}>
          {state.isOverdue ? 'LATE - leave immediately' : 'Time to leave'}
        </Text>
      </View>

      <Text style={styles.meta}>Drive time with live traffic: {Math.round(driveSec / 60)} min</Text>

      <Pressable style={styles.cta} onPress={() => openNativeNavigation({ lat, lng, label: params.name })}>
        <Text style={styles.ctaText}>Open navigation</Text>
      </Pressable>

      <Pressable style={styles.secondary} onPress={shareInvite}>
        <Text style={styles.secondaryText}>Invite a friend to meet me there</Text>
      </Pressable>

      <Text style={styles.linkPreview} numberOfLines={2}>
        {meetupLink}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12 },
  destLabel: { color: '#9AA7C2', fontSize: 12, textTransform: 'uppercase', letterSpacing: 2 },
  destName: { color: '#FFFFFF', fontSize: 28, fontWeight: '700' },
  arrival: { color: '#9AA7C2', fontSize: 14 },
  countBox: {
    backgroundColor: '#0C1A0C',
    borderColor: '#84F542',
    borderWidth: 1,
    padding: 24,
    borderRadius: 18,
    marginTop: 16,
    alignItems: 'center',
  },
  countBoxLate: { backgroundColor: '#2A0707', borderColor: '#DC2626' },
  count: { color: '#84F542', fontSize: 84, fontWeight: '300', letterSpacing: -2 },
  countLate: { color: '#FCA5A5' },
  countLabel: { color: '#9AA7C2', fontSize: 12, marginTop: 4, letterSpacing: 1 },
  meta: { color: '#9AA7C2', fontSize: 13, marginTop: 8 },
  cta: { backgroundColor: '#84F542', padding: 16, borderRadius: 12, marginTop: 16 },
  ctaText: { color: '#000000', fontWeight: '800', textAlign: 'center', fontSize: 16 },
  secondary: { backgroundColor: '#111111', padding: 16, borderRadius: 12 },
  secondaryText: { color: '#FFFFFF', fontWeight: '600', textAlign: 'center' },
  linkPreview: { color: '#5A6886', fontSize: 11, fontFamily: 'Menlo', marginTop: 12 },
});
