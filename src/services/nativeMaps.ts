import { Linking, Platform } from 'react-native';

export interface OpenNavOpts {
  lat: number;
  lng: number;
  label?: string;
}

export async function openNativeNavigation({ lat, lng, label }: OpenNavOpts) {
  const encoded = label ? encodeURIComponent(label) : '';
  if (Platform.OS === 'ios') {
    const url = `http://maps.apple.com/?daddr=${lat},${lng}&q=${encoded}`;
    await Linking.openURL(url);
    return;
  }
  const url = `google.navigation:q=${lat},${lng}&mode=d`;
  const canOpen = await Linking.canOpenURL(url);
  await Linking.openURL(
    canOpen ? url : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  );
}
