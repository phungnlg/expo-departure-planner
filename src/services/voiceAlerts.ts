import * as Speech from 'expo-speech';

export function speakDepartureNow(destinationName: string) {
  Speech.speak(`Leave now for ${destinationName}.`, { rate: 1.0, pitch: 1.0 });
}

export function speakLate(minutes: number, destinationName: string) {
  const phrase =
    minutes === 1
      ? `You are one minute late for ${destinationName}.`
      : `You are ${minutes} minutes late for ${destinationName}.`;
  Speech.speak(phrase, { rate: 1.0 });
}

export function cancelVoice() {
  Speech.stop();
}

export interface LateInterval {
  intervalMin: number;
  startedAt: number;
  destinationName: string;
}

export function makeLateAnnouncer(interval: LateInterval) {
  let lastAnnouncedAt = interval.startedAt;
  return function tick(nowMs: number) {
    const minutes = Math.floor((nowMs - interval.startedAt) / 60_000);
    const sinceLast = (nowMs - lastAnnouncedAt) / 60_000;
    if (minutes > 0 && sinceLast >= interval.intervalMin) {
      speakLate(minutes, interval.destinationName);
      lastAnnouncedAt = nowMs;
    }
  };
}
