# Late Wife - Departure Planner POC

React Native + Expo conversion of a React (.jsx) "Late Wife" web app into a published
mobile app skeleton. Demonstrates the exact integrations the upstream Upwork brief calls
for: Google Places Autocomplete + Google Directions with live traffic, deep-link meet-up
flow with payload preserved, native TTS voice alerts, and native navigation hand-off.

## Phase 1 - Core app

- Google Places Autocomplete with session-token batching (`src/services/googlePlaces.ts`)
- Google Maps Directions API with `traffic_model=best_guess` (`src/services/googleDirections.ts`)
- Departure-time calculator with personal buffers (walk-to-car + car-to-seat)
- Live countdown with red overdue counter (`-1`, `-2`, `-3` min)
- Native voice alerts via `expo-speech` - configurable late-announcement interval 1-15 min
- One-tap hand-off to Apple Maps (iOS) / Google Maps (Android) (`src/services/nativeMaps.ts`)
- Recent trip history + buffer settings

## Phase 2 - Social meet-up

- Branch.io / Firebase Dynamic Links shape via `expo-linking` (`src/services/dynamicLinks.ts`)
- Smart deep link carries `placeId + destination name + arrival time + inviter name`
- Universal Links / App Links wired in `app.json` (`latewife.app.link`, `latewife://meetup`)
- On open: payload parsed, "Invite received" banner shown, prefills the plan form
- Fallback URLs to App Store / Play Store when app is not installed
- Pre-written share message generator + `Share.share` integration

## Stack

- Expo SDK 51 + Expo Router
- React Native 0.74, TypeScript strict
- Zustand for trip + buffers + pending invite state
- expo-linking, expo-speech, expo-notifications

## Run

```sh
npm install
npm run start
```

Set `EXPO_PUBLIC_GOOGLE_MAPS_KEY` in `.env` to hit live Google APIs. With no key, the
service layer falls back to mocked autocomplete + drive-time so the POC boots clean.

## File map

| Path | Purpose |
| --- | --- |
| `app/index.tsx` | Home + buffers card + trip history |
| `app/plan.tsx` | Places Autocomplete + arrival time + Directions fetch |
| `app/countdown.tsx` | Live countdown, overdue counter, voice alerts, native nav, share |
| `app/invite.tsx` | Deep-link payload handler + "invite received" banner |
| `app/settings.tsx` | Buffers + late-announce interval (1-15 min) |
| `src/services/googlePlaces.ts` | Autocomplete + place detail, session-token aware |
| `src/services/googleDirections.ts` | Drive time with `departure_time` + traffic model |
| `src/services/dynamicLinks.ts` | Build + parse meet-up smart link, store-fallback URLs |
| `src/services/voiceAlerts.ts` | expo-speech departure + late-by-N-min announcer |
| `src/services/nativeMaps.ts` | Apple Maps / Google Maps native hand-off |
| `src/services/departure.ts` | Departure time + countdown math |
| `src/store/tripStore.ts` | Trip history, buffers, pending invite |

## Notes

- Real Branch.io / Firebase Dynamic Links integration: swap `dynamicLinks.ts` with the
  vendor SDK; the smart-link payload shape is already defined so callers stay stable.
- Universal Links / App Links: configure `apple-app-site-association` + `assetlinks.json`
  on `latewife.app` before App Store / Play Store submission.
- Architecture intentionally treats Phase 2 deep linking as a thin layer on top of the
  same `Trip` model used in Phase 1, so the meet-up flow re-uses the existing planner.
