import { create } from 'zustand';

export interface Destination {
  placeId: string;
  name: string;
  lat: number;
  lng: number;
}

export interface Trip {
  id: string;
  destination: Destination;
  arrivalUnix: number;
  driveDurationSec: number;
  departureUnix: number;
  createdAt: number;
}

export interface InviteContext {
  destinationName: string;
  destinationPlaceId: string;
  arrivalUnix: number;
  inviterName: string;
}

interface TripStore {
  walkToCarMin: number;
  carToSeatMin: number;
  lateAnnounceIntervalMin: number;
  history: Trip[];
  pendingInvite: InviteContext | null;
  setBuffers: (walk: number, seat: number) => void;
  setLateInterval: (n: number) => void;
  recordTrip: (t: Trip) => void;
  setPendingInvite: (i: InviteContext | null) => void;
}

export const useTripStore = create<TripStore>((set, get) => ({
  walkToCarMin: 3,
  carToSeatMin: 4,
  lateAnnounceIntervalMin: 2,
  history: [],
  pendingInvite: null,
  setBuffers: (walk, seat) => set({ walkToCarMin: walk, carToSeatMin: seat }),
  setLateInterval: (n) => set({ lateAnnounceIntervalMin: Math.max(1, Math.min(15, n)) }),
  recordTrip: (t) => set({ history: [t, ...get().history].slice(0, 20) }),
  setPendingInvite: (i) => set({ pendingInvite: i }),
}));
