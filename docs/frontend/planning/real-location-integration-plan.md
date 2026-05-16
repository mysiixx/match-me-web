# Real Location Integration Plan

## Goal

During onboarding, the user should either allow browser location access or provide a city as a fallback(mandatory field). Browser location should update the stored location only after meaningful movement, initially defined as a 10 km step. If browser location is unavailable, denied, or unsupported, the city fallback should still create a usable location record for discovery and recommendations.

## Current Codebase State

- Backend already has `PUT /me/location` in `LocationController`.
- User locations are stored as PostGIS `geography(Point,4326)` in `UserLocation`.
- Recommendations already use `ST_Distance` through `UserLocationRepository.findMutualUserIdsWithinRadius`.
- Profile completion already requires a `user_locations` record in `UserProfileService.isProfileComplete`.
- Frontend profile onboarding currently only saves a free-text `city` field and does not call `/me/location`.
- Frontend has no `navigator.geolocation` flow, no `api/location.ts`, and no city-to-coordinate fallback.

## Recommended MVP Approach

Use a city autocomplete/select plus a local city coordinate registry as the first fallback implementation. Do not start with a map picker.

This is simpler for users during onboarding, easier to implement, works reliably in local/demo environments, and avoids external map tile or geocoding provider dependencies. A map picker can be added later for users who want to set a more precise manual location.

## Backend Plan

1. Add validation to `UpdateUserLocationRequest`.
   - `latitude`: required, `-90..90`
   - `longitude`: required, `-180..180`
   - `preferredRadiusMeters`: required, `10000..20000000`
   - `source`: required

2. Add `GET /me/location`.
   - Allows the frontend to show current saved location state.
   - Useful for showing whether the stored source is `BROWSER` or `MANUAL`.

3. Make onboarding status explicit.
   - Add `locationComplete` to `OnboardingStatusResponse`.
   - Keep `profileComplete` focused on profile fields.
   - Final onboarding completion should require `profileComplete && bioComplete && locationComplete`.

4. Fix seed/demo coordinate constructor usage.
   - `UpdateUserLocationRequest` constructor order is `latitude, longitude`.
   - Some seeder code currently passes `longitude, latitude`.

5. Add database hardening.
   - Add proper migrations later, preferably Flyway.
   - Ensure PostGIS extension exists: `CREATE EXTENSION IF NOT EXISTS postgis;`.
   - Add a `GIST` index on `user_locations.location`.

## Frontend Plan

1. Add `src/api/location.ts`.
   - `getMyLocation(token)`
   - `updateMyLocation(token, request)`
   - Request fields:
     - `latitude`
     - `longitude`
     - `preferredRadiusMeters`
     - `source: "BROWSER" | "MANUAL"`

2. Add a city coordinate registry.
   - MVP can be a local frontend file, for example `src/data/cities.ts`.
   - Include common Estonian cities first: Tallinn, Tartu, Narva, Parnu, Kohtla-Jarve, Viljandi, Rakvere, Maardu, Sillamae, Kuressaare, Voru, Valga, Haapsalu, Paide, Johvi, Keila, Elva, Saue, Rapla, Tapa, Polva, Jogeva, Kivioli, Turi, Paldiski.
   - Store display name, normalized key, latitude, and longitude.

3. Replace free-text city input with autocomplete/select.
   - Save selected city name to `/me/profile`.
   - If browser location is unavailable, use selected city coordinates for `/me/location` with `source: "MANUAL"`.

4. Add a `LocationSection` component to the profile/onboarding page.
   - "Use my current location" action.
   - City fallback selector.
   - Preferred radius selector or slider.
   - Status display for saved/manual/browser/failed states.

5. Add browser geolocation support.
   - Use `navigator.geolocation.getCurrentPosition` when the user clicks the location action.
   - On success, call `PUT /me/location` with `source: "BROWSER"`.
   - On denied/error/unsupported, keep the city fallback path available.

6. Add 10 km movement updates.
   - Start `navigator.geolocation.watchPosition` only after the user has granted permission.
   - Keep the last saved point in state and optionally `localStorage`.
   - Use a Haversine distance helper.
   - Only send another `PUT /me/location` when distance from last saved point is at least `10 km`.
   - Refresh onboarding status after successful location saves.

## Suggested UX Flow

1. User opens profile/onboarding.
2. User fills profile fields and selects city.
3. User can click "Use my current location".
4. If permission is granted:
   - Save browser coordinates.
   - Mark location as browser based.
   - Use city only as display/fallback.
5. If permission is denied or unavailable:
   - Save selected city coordinates.
   - Mark location as manual.
6. Onboarding is complete after profile, bio, and location are all complete.

## Later Enhancements

- Add map picker for exact manual location.
- Move city registry to backend and expose `GET /locations/cities`.
- Add reverse geocoding to suggest city from browser coordinates.
- Let users choose between exact browser location and city-level privacy mode.
- Store location accuracy from browser geolocation if needed.

## Test Plan

### Backend

- `PUT /me/location` succeeds with `BROWSER`.
- `PUT /me/location` succeeds with `MANUAL`.
- Invalid latitude/longitude/radius returns `400`.
- `GET /me/location` returns the saved location.
- Onboarding status returns `locationComplete=false` before location save.
- Onboarding status returns `locationComplete=true` after location save.
- Recommendations respect updated location radius.

### Frontend

- Browser location allowed path saves location and refreshes onboarding status.
- Browser location denied path allows city fallback.
- Unsupported geolocation path allows city fallback.
- City fallback sends coordinates and `source: "MANUAL"`.
- Moving less than 10 km does not update location.
- Moving 10 km or more updates location.

## Implementation Order

1. Backend validation and `GET /me/location`.
2. Explicit `locationComplete` onboarding status.
3. Frontend `api/location.ts` and location types.
4. City registry and city selector.
5. `LocationSection` on profile/onboarding page.
6. Browser geolocation save.
7. `watchPosition` plus 10 km update threshold.
8. Backend and frontend tests.
