# Archetype Match

Archetype Match is a full-stack recommendation app for connecting users based on profile information, location, and archetype-style bio answers. Users can register, complete a profile, receive prioritized recommendations, send and manage connection requests, and chat in real time after a connection is accepted.

Live demo: https://archetype-match.joeltek.ee

## Tech Stack

- Backend: Java 25, Spring Boot 4, Spring Security, JWT, WebSocket/STOMP, JPA/Hibernate
- Frontend: React 19, TypeScript, Vite, Material UI
- Database: PostgreSQL with PostGIS
- Realtime: Spring WebSocket message broker with STOMP client

## Features

- Register and log in with email/password
- Password hashing with bcrypt
- JWT access tokens and refresh-token based remember-me login
- Editable profile with display name, about me text, birth date, city, location preferences, and profile picture upload/removal
- Bio quiz with 18 answers used to calculate archetype scores
- Location-aware recommendations with maximum 10 recommendations at a time
- Recommendation dismissals so dismissed users are not shown again
- Connection requests: send, accept, reject, remove connection
- Profile visibility limited to allowed users: recommendations, pending requests, accepted connections, or own profile
- Realtime chat between connected users only
- Chat list ordered by latest activity, unread message indicator, message timestamps, paginated message history
- Online/offline and typing indicators
- Dev seeder for empty, 20-user, and 200-user review datasets

## Repository Structure

```text
match-me-backend/    Spring Boot backend
match-me-frontend/   React + TypeScript frontend
docs/common/         Assignment and review notes
```

## Requirements

For Docker setup:

- Docker Desktop or Docker Engine with Docker Compose

For manual setup:

- Java 25
- Node.js and npm
- PostgreSQL with PostGIS extension
- OpenSSL, for generating local JWT keys

## Docker Setup

The quickest way to run the full app locally is Docker Compose. It starts:

- PostgreSQL 17 with PostGIS
- Spring Boot backend on `http://localhost:8081`
- React frontend on `http://localhost:3000`

From the repository root:

```bash
docker compose up --build
```

Then open:

```text
http://localhost:3000
```

The backend runs with the `dev` profile in Docker, so the review seeder is available at:

```text
http://localhost:8081/seeder
```

Useful Docker commands:

```bash
docker compose up --build
docker compose down
docker compose down -v
```

Use `docker compose down -v` only when you want to remove the Docker database, uploaded avatars, and generated local JWT keys.

## Local Setup

### 1. Create databases

Create one database for development and one for backend integration tests. Both need PostGIS enabled.

```bash
createdb matchme
createdb matchme_test

psql -d matchme -c "CREATE EXTENSION IF NOT EXISTS postgis;"
psql -d matchme_test -c "CREATE EXTENSION IF NOT EXISTS postgis;"
```

The current local backend config expects:

```text
database: matchme
test database: matchme_test
username: postgres
password: 8ded6076
```

Adjust `match-me-backend/src/main/resources/application.properties` and `match-me-backend/src/test/resources/application-test.properties` if your local PostgreSQL credentials differ.

### 2. Generate JWT keys

From the repository root, create the key directory expected by the backend config:

```bash
mkdir -p ../JWT-keys
openssl genpkey -algorithm RSA -out ../JWT-keys/private.key -pkeyopt rsa_keygen_bits:2048
openssl rsa -pubout -in ../JWT-keys/private.key -out ../JWT-keys/public.key
```

The backend reads these paths by default:

```text
../../JWT-keys/private.key
../../JWT-keys/public.key
```

relative to `match-me-backend/`.

### 3. Configure frontend environment

`match-me-frontend/.env` should contain:

```text
VITE_API_BASE_URL=http://localhost:8080
VITE_WS_BASE_URL=ws://localhost:8080/ws/chat
```

### 4. Start backend

Use the `dev` profile when you want the review seeder page at `/seeder`.

```bash
cd match-me-backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

Backend runs at:

```text
http://localhost:8080
```

### 5. Start frontend

In another terminal:

```bash
cd match-me-frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## Review Data Seeder

When the backend is running with the `dev` profile, open:

```text
http://localhost:8080/seeder
```

Seeder options:

- `0 users`: clears users, profiles, bios, locations, chats, connections, recommendations, and uploaded avatars
- `20 users`: loads a small curated dataset
- `200 users`: loads a larger fictitious dataset for recommendation testing

Seeded users use:

```text
Password123!
```

Demo accounts from the 20-user dataset:

| Email | Email | Email | Email |
| --- | --- | --- | --- |
| `liisa@example.com` | `mart@example.com` | `ragnar@example.com` | `anna@example.com` |
| `kristjan@example.com` | `laura@example.com` | `kertu@example.com` | `marko@example.com` |
| `alex@example.com` | `grete@example.com` | `henry@example.com` | `marleen@example.com` |
| `otto@example.com` | `eva@example.com` | `raul@example.com` | `tiina@example.com` |
| `janar@example.com` | `sandra@example.com` | `denis@example.com` | `katri@example.com` |

The 200-user dataset generates fictitious users with `@example.com` emails and the same password.

## Usage Guide

1. Register or log in.
2. Complete the profile page, including city/location preference.
3. Complete the bio quiz.
4. Open Discovery to view recommendations.
5. Dismiss recommendations or send connection requests.
6. Open Friends to view connections, incoming requests or sent requests.
7. Accept an incoming request from another user or cancel sent requests.
8. Open the connected user's profile or start/resume a chat (message), or cancel connection (remove).
9. From chats page start/resume chat with connected users.

Recommendations are based on:

- archetype score compatibility calculated from bio quiz answers
- mutual radius-based location filtering
- dismissed recommendations
- existing pending or accepted connections

The algorithm intentionally derives compatibility from user answers instead of asking users to manually choose a target archetype.

## Useful Endpoints

Core generic API endpoints:

```text
GET /me
GET /me/profile
PATCH /me/profile
GET /me/bio
PUT /me/bio
GET /users/{id}
GET /users/{id}/profile
GET /users/{id}/bio
GET /recommendations
POST /recommendations/{targetUserId}/dismiss
GET /connections
POST /connections
GET /connections/requests
GET /connections/requests/sent
GET /chats
GET /chats/{chatId}/messages?page=0&size=20
POST /chats/{chatId}/messages
```

Development-only:

```text
GET /seeder
POST /seeder
```

## Testing

Backend tests:

```bash
cd match-me-backend
./mvnw test
```

Frontend production build:

```bash
cd match-me-frontend
npm run build
```

Frontend lint:

```bash
cd match-me-frontend
npm run lint
```

Last verified locally:

```text
Backend: 99 tests passing
Frontend: production build passing
```

## Notes for Reviewers

- The hosted demo is available at https://archetype-match.joeltek.ee.
- For controlled review data, run the project locally with the `dev` profile and use `/seeder`.
- Profile data is intentionally not searchable.
- Email is private and is not returned by public user/profile/bio endpoints.
- Chat is only available between accepted connections.
- Realtime chat uses WebSocket/STOMP rather than polling.
- Docker Compose setup is planned to make local review startup a single command.

## Design Notes

### Authentication

Passwords are hashed with bcrypt before storage. Login returns a JWT access token for authenticated API calls. The optional remember-me flow uses refresh tokens so the access token can stay short-lived while the session can still be resumed.

### Profile Visibility

Profiles are intentionally not searchable. A user can view another user's profile only when that user is recommended, there is a pending connection request between them, or they are already connected. Unauthorized profile access is treated as not found so callers cannot distinguish between a missing user and a private profile.

### Recommendations

Recommendations are calculated from bio quiz answers and filtered by location. The bio quiz produces archetype scores, and the recommendation algorithm compares complementary score pairs to produce a match percentage. Users do not manually choose a target archetype; compatibility is derived from their answers.

Before recommendations are returned, the requester must have a complete profile, complete bio, and saved location. Candidate users must also have complete profile and bio data before they can appear in recommendations. Recommendations are sorted strongest first, capped at 10, and persisted as a snapshot so profile access can be checked consistently after the recommendation list is shown.

### Location And PostGIS

Location filtering uses PostgreSQL/PostGIS distance checks and each user's preferred radius. API payloads use the usual `latitude` and `longitude` field names. Internally, JTS/PostGIS points use `x = longitude` and `y = latitude`, so backend point creation intentionally stores coordinates in `longitude, latitude` order.

### Realtime Chat

Chat is available only after an accepted connection exists. Messages are stored in the database and sent through WebSocket/STOMP events so active chat views update immediately without polling. The chat list also receives realtime updates so unread indicators and latest-message ordering can update as new messages arrive.

### Seeder

The seeder is available only in the `dev` profile. It supports an empty database, a small curated 20-user dataset, and a larger 200-user dataset. This makes it possible to review the app with no users, a few predictable users, or enough users to inspect recommendation behavior at a larger scale.
