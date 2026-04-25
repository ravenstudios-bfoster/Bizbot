# What's for Dinner

A React Native (Expo) mobile app for couples that ends the "what do you want to eat?" debate.
Both partners swipe Tinder-style on nearby restaurants — first mutual right-swipe wins.
Past meals (manually logged, and later auto-imported from bank transactions via Plaid) feed an
algorithmic ranker so suggestions get smarter over time.

## Status

MVP scaffold (Phase 1). Free path only — manual meal logging, no Plaid yet.

## Stack

- **Expo** (managed workflow) + TypeScript + `expo-router`
- **Firebase**: Auth (email/password), Firestore, Cloud Functions (Node 20)
- **Google Places API** (proxied via Cloud Function so the key stays server-side)
- **react-native-reanimated** + **react-native-gesture-handler** for swipe deck

## Project layout

```
app/                       expo-router screens
  (auth)/                  sign-in, sign-up
  (app)/                   tab nav: decide, history, log, pair, settings
    session/[id].tsx       active swipe session
src/
  firebase/                Firebase init
  hooks/                   useAuth, useHousehold, useLocation
  services/                places, ranking, sessions, pairing
  components/              SwipeCard
  types/                   shared TypeScript types
functions/                 Firebase Cloud Functions (Places proxy + matcher)
firestore.rules            security rules
firebase.json              Firebase project config
```

## Setup

### 1. Install dependencies

```bash
npm install
cd functions && npm install && cd ..
```

### 2. Create a Firebase project

1. Go to https://console.firebase.google.com and create a new project.
2. Enable **Authentication** → Email/Password.
3. Enable **Firestore** (start in production mode — rules are included).
4. Add a **Web app** in Project Settings and copy the config values.
5. Copy `.env.example` to `.env` and fill in the Firebase values:

```bash
cp .env.example .env
```

### 3. Get a Google Places API key

1. Enable **Places API** in Google Cloud Console for your Firebase project.
2. Create an API key restricted to the Places API.
3. Store it as a Firebase secret (used by Cloud Functions only):

```bash
firebase functions:secrets:set GOOGLE_PLACES_API_KEY
```

### 4. Deploy backend

```bash
firebase deploy --only firestore:rules,functions
```

After deploy, copy the Functions base URL into `.env`:

```
EXPO_PUBLIC_FUNCTIONS_BASE_URL=https://us-central1-<your-project>.cloudfunctions.net
```

If `EXPO_PUBLIC_FUNCTIONS_BASE_URL` is empty, the app falls back to a built-in mock
restaurant list so you can demo the swipe flow without a backend.

### 5. Run the app

```bash
npm start
```

Then press `i` for iOS simulator, `a` for Android, or scan the QR with Expo Go.

## Data model

```
users/{uid}                    { uid, email, displayName, householdId, createdAt }
households/{hid}               { members: [uid], createdAt }
households/{hid}/meals/{mid}   { restaurantName, placeId?, cuisine, eatenAt, eatenBy[], source, ... }
households/{hid}/sessions/{sid}{ startedBy, status, location, candidates[], swipes:{uid:{placeId:dir}}, matchedPlaceId? }
inviteCodes/{code}             { householdId, createdAt }
```

## How matching works

When a session is active, both partners swipe through the same ranked deck of nearby
restaurants. Each swipe writes to `sessions/{sid}.swipes.{uid}.{placeId}`. The
`onSessionUpdated` Cloud Function (and a client-side fallback) detects when every member
has swiped right on the same `placeId` and flips the session to `matched`. Both clients
see the result via Firestore live snapshots.

## Ranking algorithm

`src/services/ranking.ts` scores each candidate by:

- `+ rating * ratingWeight`
- `- distanceMeters * distanceWeight`
- `- recencyPenalty(visitsToThisPlace) * 2` (don't suggest where you just ate)
- `- recencyPenalty(visitsToThisCuisine) * varietyWeight` (rotate cuisines)

Recency penalty uses an exponential half-life decay (default 14 days).

## Roadmap

- [ ] Phase 2: Plaid integration — auto-import restaurant transactions
- [ ] Push notifications when partner starts a session or matches
- [ ] Photos for restaurant cards (Places photo API)
- [ ] "Spin the wheel" tiebreaker after the deck is exhausted
- [ ] Apple/Google sign-in
- [ ] Per-meal cost tracking and budget summaries
