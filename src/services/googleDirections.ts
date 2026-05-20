const DIRECTIONS_URL = 'https://maps.googleapis.com/maps/api/directions/json';

export interface DirectionsResult {
  durationSec: number;
  durationInTrafficSec: number;
  distanceMeters: number;
  summary: string;
  encodedPolyline: string;
}

export async function fetchDriveTime(opts: {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  apiKey: string;
  departureUnix?: number;
}): Promise<DirectionsResult> {
  const { origin, destination, apiKey, departureUnix } = opts;
  if (!apiKey) return mockDrive(origin, destination);

  const params = new URLSearchParams({
    origin: `${origin.lat},${origin.lng}`,
    destination: `${destination.lat},${destination.lng}`,
    key: apiKey,
    mode: 'driving',
    departure_time: String(departureUnix ?? Math.floor(Date.now() / 1000)),
    traffic_model: 'best_guess',
  });
  const res = await fetch(`${DIRECTIONS_URL}?${params.toString()}`);
  if (!res.ok) throw new Error(`Directions failed: ${res.status}`);
  const json = (await res.json()) as {
    routes: Array<{
      summary: string;
      overview_polyline: { points: string };
      legs: Array<{
        duration: { value: number };
        duration_in_traffic?: { value: number };
        distance: { value: number };
      }>;
    }>;
  };
  if (json.routes.length === 0) throw new Error('No routes returned');
  const r = json.routes[0];
  const leg = r.legs[0];
  return {
    durationSec: leg.duration.value,
    durationInTrafficSec: leg.duration_in_traffic?.value ?? leg.duration.value,
    distanceMeters: leg.distance.value,
    summary: r.summary,
    encodedPolyline: r.overview_polyline.points,
  };
}

function mockDrive(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
): DirectionsResult {
  const dLat = destination.lat - origin.lat;
  const dLng = destination.lng - origin.lng;
  const km = Math.sqrt(dLat * dLat + dLng * dLng) * 111;
  const baseSec = Math.round((km / 30) * 3600);
  return {
    durationSec: Math.max(60, baseSec),
    durationInTrafficSec: Math.max(60, Math.round(baseSec * 1.35)),
    distanceMeters: Math.round(km * 1000),
    summary: 'US-101 N (mocked)',
    encodedPolyline: '',
  };
}
