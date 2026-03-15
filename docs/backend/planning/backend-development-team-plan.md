# Match-Me Backend Development Plan (Team Version)

## Project Goal

Build a structured, secure, and scalable Spring Boot backend for the Match-Me application, with:

- JWT-based authentication
- User profiles and bios
- Recommendation engine
- Connections system
- Chat (REST + WebSocket)
- Seeder for demo data

This plan is optimized for a team of **3 developers** working in parallel.

---

## 0. Shared Design & API Contracts (Pre-work)

**Goal:** Agree on interfaces so all developers can work in parallel without blocking each other.

### Deliverables

- High-level architecture diagram (layers: Controller → Service → Repository)
- Entity list with key fields:
  - `User`, `UserProfile`, `UserBio`, `Connection`, `Chat`, `Message`, `Location`
>Location is currently stored as a text field in UserProfile.
A separate Location entity may be introduced later if geographic
matching (distance / radius search) is implemented.
  - `DismissedRecommendation`
>DismissedRecommendation is a separate entity used for recommendation feed dismiss actions.
  It is independent from `Connection.status=REJECTED` (request rejection).
- API specification (e.g. `api-specification.md`) containing:
  - Endpoint list (paths, HTTP methods, request/response DTOs)
  - Auth rules per endpoint (public / authenticated)
- Common DTOs for:
  - User summary
  - Profile
  - Bio
  - Recommendation result (user IDs or basic summaries)
  - Connection
  - Chat & Message

> **Rule:** If the contracts change later, they must be updated in the shared API spec first.

---

## Team Roles / Workstreams

These are main responsibility areas, not strict silos – developers can pair and help each other.

- **Developer 1 – Infrastructure & Authentication**
  - Project setup, configuration, security, JWT, `/me` endpoint, global error handling.
- **Developer 2 – Profile, Bio & Recommendation**
  - Profile/Bio domain, matching logic, `/recommendations`.
- **Developer 3 – Connections & Chat**
  - Connections flow, chat system (REST first, then WebSocket), typing/online later.

---

## Iteration 1 – Core Setup & Minimal Vertical Slice

### Global Objectives

- Spring Boot project running with PostgreSQL
- Basic JWT auth working
- Minimal domain slice covering:
  - `User`
  - simple Profile
  - basic Connection entity (no full flow yet)

### Developer 1 – Infrastructure & Auth

- Initialize Spring Boot project.
- Add dependencies:
  - Spring Web, Spring Data JPA, PostgreSQL Driver
  - Spring Security, Bean Validation, JWT library
- Configure `application.properties`:
  - datasource URL/username/password
  - JPA/Hibernate settings
- Implement:
  - `User` entity (`id`, `email`, `passwordHash`, `createdAt`, etc.)
  - `POST /register` (with BCrypt hashing)
  - `POST /login` (JWT generation)
  - JWT filter and Spring Security config
  - Public endpoints: `/register`, `/login`; others secured

### Developer 2 – Profile Domain Skeleton

Uses mocked authentication in tests if needed.

- Create `UserProfile` entity:
  - `userId`, `displayName`, `aboutMe`, `profileImageUrl`
- Create `UserProfileRepository`
- Define Profile DTOs:
  - `ProfileResponseDto`
  - `UpdateProfileRequestDto`
- Implement Profile service interface (without full logic at first if needed).
- Implement endpoints:
  - `GET /me/profile`
  - `PATCH /me/profile`
- Authentication for now can use:
  - SecurityPrincipal abstraction (e.g. `CurrentUser` helper)
  - or mocked user in tests

### Developer 3 – Connections Domain Skeleton

- Create `Connection` entity:
  - `id`, `user1Id`, `user2Id`, `status`, `createdAt`, `updatedAt`
- Add uniqueness constraint (user1Id + user2Id).
- Create repository: `ConnectionRepository`
- Define DTOs:
  - `ConnectionDto`
- Implement initial endpoint:
  - `GET /connections` (may return empty list for now)
- Prepare service interface for connection commands (request/accept/reject) without full logic.

### Iteration 1 Exit Criteria

- Application starts and connects to DB without errors.
- Register + login works; JWT protects secured endpoints.
- `/register`, `/login`, `/me/profile`, and `/connections` are reachable and return valid responses.
- Basic integration tests for auth and simple profile.

---

## Iteration 2 – Profile/Bio, Recommendations & Full Connections Flow

### Global Objectives

- Users can fully manage profile and bio.
- Recommendation endpoint returns user IDs.
- Connections flow works end-to-end.

### Developer 1 – `/me` and Security Polish

- Implement `GET /me` endpoint:
  - Returns safe user summary (id, displayName, maybe profileImageUrl).
- Add global exception handling:
  - Validation errors
  - Auth errors
  - NotFound, etc.
- Enhance JWT claims if needed (user id, email).

### Developer 2 – Bio & Recommendation Engine

- Implement `UserBio` entity:
  - `userId`
  - fields for interests, personalityTraits, hobbies, preferences
  - ensure at least 5 meaningful data points
- Implement endpoints:
  - `GET /me/bio`
  - `PUT /me/bio`
  - `GET /users/{id}/bio` (public-safe view)
- Implement `DismissedRecommendation` entity:
  - `userId`, `dismissedUserId`
- Implement `RecommendationService`:
  - Filter out:
    - current user
    - users already connected
    - dismissed users
    - users outside location rule (same city or similar)
  - Score candidates based on bio similarity (use a simple scoring algorithm first).
- Implement endpoint:
  - `GET /recommendations` → list of user IDs (max 10).
  - `POST /recommendations/{targetUserId}/dismiss` → persist dismiss decision
- Enforce rule:
  - If profile or bio is incomplete, `/recommendations` returns an error or empty list with a clear message.

### Developer 3 – Connections Commands

- Implement full connection logic in service layer:
  - `requestConnection(targetUserId)`
  - `acceptConnection(requestId or userId)`
  - `rejectConnection(requestId or userId)`
  - `disconnectConnection(userId)`
- Implement endpoints:
  - `GET /connections` (accepted connections only; list of IDs)
  - `GET /connections/requests` (incoming pending requests)
  - `POST /connections` (send request)
  - `PATCH /connections/{connectionId}` (accept/reject by status update)
  - `DELETE /connections/{connectionId}` (disconnect or remove request)
- Ensure:
  - Only authenticated users can call these.
  - Only valid users & states are allowed.
- Update `GET /connections` to return only accepted connections.

### Iteration 2 Exit Criteria

- Authenticated user can:
  - update profile and bio,
  - receive recommendations,
  - send, accept, reject, and disconnect connections.
- Recommendation engine respects filtering rules.
- Integration tests covering:
  - profile/bio updates
  - recommendation flow
  - connection lifecycle

---

## Iteration 3 – Chat (REST) & WebSocket

### Global Objectives

- Chat works between connected users.
- REST endpoints for chat available.
- WebSocket real-time messaging implemented.

### Developer 1 – Infrastructure for WebSocket & Common Utilities

- Configure Spring WebSocket + STOMP.
- Add security for WebSocket:
  - only authenticated users can connect.
- Use WebSocket handshake endpoint: `/ws/chat`.
- Use STOMP prefixes:
  - application: `/app`
  - broker: `/topic`
- Support JWT authentication from STOMP `CONNECT` headers.
- Define message payload DTOs:
  - `ChatMessageDto`, `TypingEventDto`, etc.
- Provide shared utilities:
  - method to get current user ID in WebSocket context.

### Developer 2 – Chat REST

- Create entities:
  - `Chat` (id, connectionId)
  - `Message` (id, chatId, senderId, content, createdAt, isRead)
- Implement repositories:
  - `ChatRepository`, `MessageRepository`
- Implement services:
  - `ChatService` (list chats for current user, ensure only for existing connections)
  - `MessageService` (send message, list messages by chat, pagination)
- Implement endpoints:
  - `GET /chats`
  - `GET /chats/{id}/messages?offset=&limit=`
  - `POST /chats/{id}/messages`

### Developer 3 – WebSocket Features

- Implement:
  - WebSocket endpoints (e.g. `/ws/chat`).
  - Topic structure (e.g. `/topic/chats/{chatId}`).
- When REST `POST /chats/{id}/messages` saves a message:
  - also send WS event to subscribers.
- Frontend uses `@stomp/stompjs` for WebSocket/STOMP communication.
- In the first Iteration 3 version, message creation remains REST-only.
- STOMP is used for:
  - broadcasting persisted messages
  - typing started/stopped events
- Implement typing indicator:
  - send “typing started/stopped” events to chat partner.
- Optional:
  - simple online/offline indicator based on last activity timestamp.

### Iteration 3 Exit Criteria

- Connected users can:
  - see chat list,
  - send and receive messages via REST,
  - see messages appear in real-time via WebSocket.
- Basic tests for chat REST endpoints and WebSocket messaging.

---

## Iteration 4 – Seeder & Demo Environment

### Global Objectives

- Provide realistic dataset for demos.
- Easy way to populate DB.

### Shared Work (all developers can contribute)

- Implement `CommandLineRunner` or dedicated `SeederService` that:
  - creates 100+ users with profiles and bios,
  - assigns locations,
  - creates connections,
  - generates some chat history.
- Optional:
  - Add configuration flag to enable/disable seeding (e.g. by Spring profile).

### Iteration 4 Exit Criteria

- With one command or configuration, DB can be populated with realistic data.
- Demo environment shows:
  - multiple recommendations,
  - several connections,
  - active chats.

---

## Parallel Work & Integration Rules

To support 3 developers working in parallel:

1. **Feature Branches**
   - Each work item is developed on a separate feature branch.
   - Naming example:  
     - `feature/auth-infrastructure`  
     - `feature/profile-bio`  
     - `feature/recommendations`  
     - `feature/connections-flow`  
     - `feature/chat-rest`  
     - `feature/chat-websocket`

2. **Shared Contracts First**
   - Before starting implementation, update `api-specification.md` and entity definitions.
   - All developers follow the same contracts.

3. **Do Not Merge Incomplete Phases**
   - You may start working on the next iteration in a branch.
   - **Do not merge** to `main` until:
     - all tasks for the current iteration pass tests,
     - endpoints behave according to the spec.

4. **Testing Requirements**
   - Each feature branch must include:
     - unit tests (services),
     - basic integration tests (key endpoint paths).
   - CI (if available) should run tests before merge.

---

## Definition of Done (Project Level)

The backend is considered done when:

- All endpoints in the API spec are implemented.
- JWT security is enforced everywhere required.
- Profiles, bios, recommendations, connections, and chat all work as designed.
- WebSocket real-time messaging works for chats.
- Seeder can populate the DB with demo data.
- Code follows agreed architecture (controller/service/repository/DTO layers).
- Tests provide reasonable coverage for main flows.
