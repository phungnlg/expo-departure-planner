import * as Linking from 'expo-linking';

export interface MeetupPayload {
  destinationPlaceId: string;
  destinationName: string;
  arrivalUnix: number;
  inviterName: string;
}

const DOMAIN = 'https://latewife.app.link';
const APP_STORE_FALLBACK = 'https://apps.apple.com/app/id000000000';
const PLAY_STORE_FALLBACK = 'https://play.google.com/store/apps/details?id=com.phungnlg.latewife';

export function buildMeetupLink(payload: MeetupPayload, branchKey?: string): string {
  const params = new URLSearchParams({
    placeId: payload.destinationPlaceId,
    name: payload.destinationName,
    arrival: String(payload.arrivalUnix),
    inviter: payload.inviterName,
    fallback_ios: APP_STORE_FALLBACK,
    fallback_android: PLAY_STORE_FALLBACK,
    ...(branchKey ? { branch_key: branchKey } : {}),
  });
  return `${DOMAIN}/meetup?${params.toString()}`;
}

export function parseMeetupLink(url: string): MeetupPayload | null {
  try {
    const parsed = Linking.parse(url);
    const q = parsed.queryParams ?? {};
    if (!q.placeId || !q.arrival) return null;
    return {
      destinationPlaceId: String(q.placeId),
      destinationName: String(q.name ?? 'Meet-up'),
      arrivalUnix: Number(q.arrival),
      inviterName: String(q.inviter ?? 'A friend'),
    };
  } catch {
    return null;
  }
}

export function preWrittenMessage(payload: MeetupPayload): string {
  const time = new Date(payload.arrivalUnix * 1000).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  const link = buildMeetupLink(payload);
  return `Meet me at ${payload.destinationName} by ${time}. Tap to get there on time: ${link}`;
}
