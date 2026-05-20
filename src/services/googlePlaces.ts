const PLACES_URL = 'https://maps.googleapis.com/maps/api/place/autocomplete/json';
const PLACE_DETAIL_URL = 'https://maps.googleapis.com/maps/api/place/details/json';

export interface AutocompleteSuggestion {
  placeId: string;
  primary: string;
  secondary: string;
}

export interface PlaceDetail {
  placeId: string;
  formattedAddress: string;
  lat: number;
  lng: number;
}

export async function autocomplete(
  input: string,
  apiKey: string,
  sessionToken: string,
): Promise<AutocompleteSuggestion[]> {
  if (!input.trim()) return [];
  if (!apiKey) return mockSuggestions(input);

  const params = new URLSearchParams({
    input,
    key: apiKey,
    sessiontoken: sessionToken,
    types: 'geocode|establishment',
  });
  const res = await fetch(`${PLACES_URL}?${params.toString()}`);
  if (!res.ok) throw new Error(`Places autocomplete failed: ${res.status}`);
  const json = (await res.json()) as {
    predictions: Array<{
      place_id: string;
      structured_formatting: { main_text: string; secondary_text: string };
    }>;
  };
  return json.predictions.map((p) => ({
    placeId: p.place_id,
    primary: p.structured_formatting.main_text,
    secondary: p.structured_formatting.secondary_text,
  }));
}

export async function placeDetail(
  placeId: string,
  apiKey: string,
  sessionToken: string,
): Promise<PlaceDetail> {
  if (!apiKey) return mockDetail(placeId);

  const params = new URLSearchParams({
    place_id: placeId,
    key: apiKey,
    sessiontoken: sessionToken,
    fields: 'place_id,formatted_address,geometry',
  });
  const res = await fetch(`${PLACE_DETAIL_URL}?${params.toString()}`);
  if (!res.ok) throw new Error(`Places detail failed: ${res.status}`);
  const json = (await res.json()) as {
    result: {
      place_id: string;
      formatted_address: string;
      geometry: { location: { lat: number; lng: number } };
    };
  };
  return {
    placeId: json.result.place_id,
    formattedAddress: json.result.formatted_address,
    lat: json.result.geometry.location.lat,
    lng: json.result.geometry.location.lng,
  };
}

function mockSuggestions(input: string): AutocompleteSuggestion[] {
  const seeds = [
    { primary: 'Blue Bottle Coffee', secondary: 'Mission, San Francisco, CA' },
    { primary: 'SFMOMA', secondary: '151 3rd St, San Francisco, CA' },
    { primary: 'Dolores Park', secondary: '19th & Dolores, San Francisco, CA' },
    { primary: 'Ferry Building', secondary: 'Embarcadero, San Francisco, CA' },
  ];
  return seeds
    .filter((s) => s.primary.toLowerCase().includes(input.toLowerCase()) || input.length < 3)
    .map((s, i) => ({ placeId: `mock_${i}`, ...s }));
}

function mockDetail(placeId: string): PlaceDetail {
  return {
    placeId,
    formattedAddress: 'Mock address, San Francisco, CA',
    lat: 37.7749,
    lng: -122.4194,
  };
}
