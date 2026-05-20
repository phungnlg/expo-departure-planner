import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { parseMeetupLink } from '@/services/dynamicLinks';
import { useTripStore } from '@/store/tripStore';

export default function RootLayout() {
  const router = useRouter();
  const setPendingInvite = useTripStore((s) => s.setPendingInvite);

  useEffect(() => {
    const handle = (url: string | null) => {
      if (!url) return;
      const payload = parseMeetupLink(url);
      if (!payload) return;
      setPendingInvite({
        destinationName: payload.destinationName,
        destinationPlaceId: payload.destinationPlaceId,
        arrivalUnix: payload.arrivalUnix,
        inviterName: payload.inviterName,
      });
      router.push('/invite');
    };
    Linking.getInitialURL().then(handle);
    const sub = Linking.addEventListener('url', ({ url }) => handle(url));
    return () => sub.remove();
  }, [router, setPendingInvite]);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#000000' },
          headerTintColor: '#84F542',
          contentStyle: { backgroundColor: '#000000' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Late Wife' }} />
        <Stack.Screen name="plan" options={{ title: 'Plan trip' }} />
        <Stack.Screen name="countdown" options={{ title: 'Departure' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="invite" options={{ title: 'Invite received', presentation: 'modal' }} />
      </Stack>
    </>
  );
}
