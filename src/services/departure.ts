export interface BufferConfig {
  walkToCarMin: number;
  carToSeatMin: number;
}

export function computeDepartureUnix(opts: {
  arrivalUnix: number;
  driveDurationSec: number;
  buffer: BufferConfig;
}): number {
  const { arrivalUnix, driveDurationSec, buffer } = opts;
  const totalBufferSec = (buffer.walkToCarMin + buffer.carToSeatMin) * 60;
  return arrivalUnix - driveDurationSec - totalBufferSec;
}

export interface CountdownState {
  remainingSec: number;
  overdueSec: number;
  isOverdue: boolean;
}

export function computeCountdown(departureUnix: number, nowMs: number = Date.now()): CountdownState {
  const remainingSec = departureUnix - Math.floor(nowMs / 1000);
  if (remainingSec >= 0) {
    return { remainingSec, overdueSec: 0, isOverdue: false };
  }
  return { remainingSec: 0, overdueSec: Math.abs(remainingSec), isOverdue: true };
}

export function formatCountdown(state: CountdownState): string {
  const total = state.isOverdue ? state.overdueSec : state.remainingSec;
  const sign = state.isOverdue ? '-' : '';
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${sign}${m}:${s.toString().padStart(2, '0')}`;
}
