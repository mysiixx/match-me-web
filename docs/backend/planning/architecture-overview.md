# Match-Me Backend – Architecture Overview

## 1. Project Goal

The goal of this backend is to build a REST-based recommendation platform that connects users based on their profile information.

Matching comes through ArchetypeMatching. It's matching people, whose  personality profiles are psychologically compatible – either through similarity or balance.

The backend must:
- Support user registration and authentication.
- Manage user profiles and biographical data.
- Provide prioritized recommendations.
- Handle connection requests.
- Support real-time chat between connected users.
- Persist all data in PostgreSQL.
- Follow RESTful design principles.

This backend is implemented using Java + Spring Boot, as required by the Coding Fundamentals specification.
## 2. Technology Stack
- **Language:** Java
- **Framework:** Spring Boot
  - Spring Web
  - Spring Security
  - Spring Data JPA
  - Spring WebSocket (STOMP)
- **Database:** PostgreSQL
- **Authentication:**
  - JWT (JSON Web Token)
  - Bcrypt password hashing
- **Data format:** JSON (REST API)
- **Real-time communication:** WebSocket (STOMP over WebSocket)
## 3. Package Structure

Proposed modular package structure (may change during development):
```markdown
ee.joeltek.match-me-backend
├── config
├── auth
├── user
├── profile
├── bio
├── recommendation
├── connection
├── chat
└── common
```
### Package Responsibilities
`config`
- Security configuration
- JWT filter
- Password encoder bean
- WebSocket configuration
- CORS configuration

`auth`
- Registration
- Login
- JWT generation and validation

`user`
- Basic user data
- `/users/{id}`
- `/me`

`profile`
- User profile information
- `/users/{id}/profile`
- `/me/profile`

`bio`
- Biographical data used for recommendations
- `/users/{id}/bio`
- `/me/bio`

`recommendation`
- Recommendation scoring logic
- `/recommendations`

`connection`
- Connection requests and status handling
- `/connections`

`chat`
- Chat entity and message handling
- WebSocket message mapping
- Chat history REST endpoints

`common`
- Global exception handling
- Shared DTOs
- Utility classes
> Note: Inside every "feature" package: `entity`, `dto`, `repository`, `service`, `controller`.

## 4. Domain Model (data model)

### 4.1 User

**Table:** `users`  
**Purpose:** authentication and public identity.

Possible Fields (initial plan):
- `id` (Primary Key)
- `email` (unique, private)
- `passwordHash`
- meta fields: `createdAt`, `updatedAt`, `isActive` etc.

### 4.2 UserProfile

**Table:** `user_profiles`  
**Purpose:** "About me" style information shown on profile page.

Possible Fields:
- `userId` (FK → users.id)
- `displayName`
- `firstName`
- `lastName`
- `customProfilePictureUrl` (Here user uploaded profile picture Url. Backend represents effective image Url via DTO-s `profilePictureurl`. Priority: custom upload > archetype image > placeholder)
- `aboutMe` (text)
- `location` (eq city or city + country)
- additional display-related information.

### 4.3 UserBio

**Table:** `user_bios`  
**Purpose:** data used for recommendation scoring (minimum 5 data points).

Possible fields:
- `userId` (FK → users.id)
- `age` or `birthYear`
- `interests` (JSON or separate table)
- `favoriteMusic`
- `favoriteFood`
- `lookingFor` (description or enum)
- `preferredLocationRadius` (for proximity-based matching)

### 4.4 Connection

**Table:** `connections`  
**Purpose:** represents relationship between two users.

Possible Fields:
- `id`
- `userAId`
- `userBId`
- `status` (PENDING, ACCEPTED, REJECTED, BLOCKED)
- `createdAt`, `updatedAt`

### 4.5 Chat

**Table:** `chats`  
**Purpose:** one chat per pair of connected users.

Possible Fields:
- `id`
- `userAId`
- `userBId`
- `lastMessageAt`
- `createdAt`

### 4.6 Message

**Table:** `messages`  
**Purpose:** individual chat message.

Possible Fields:
- `id`
- `chatId`
- `senderId`
- `content`
- `sentAt`
- `readAt` ( can be null, if not read)

### 4.7 Additional Tables

- `dismissed_recommendations`
    - to remember user “swipe left / dismiss” decisions.
    - fields: `id`, `userId`, `dismissedUserId`, `dismissedAt`.
    - used only for recommendation feed filtering.
- location related table, for Proximity-based location feature.

## 5. REST Endpoints

Only required endpoints for now. Details may add later.

### 5.1 Users

- `GET /users/{id}`
    - Returns: id, displayName, profilePictureUrl.
- `GET /users/{id}/profile`
    - Returns: profile information (aboutMe, location, etc.).
- `GET /users/{id}/bio`
    - Returns: biographical data used for recommendations.

### 5.2 Me (Authenticated User)

- `GET /me`
- `GET /me/profile`
- `GET /me/bio`
- `PUT /me/profile`
- `PUT /me/bio`

### 5.3 Recommendations

- `GET /recommendations`
- `POST /recommendations/{targetUserId}/dismiss`

Returns:
- Maximum 10 recommended user IDs.
- Sorted by recommendation score (highest first).
- Only returns user IDs (additional data must be fetched separately).
- Must exclude users already dismissed by the authenticated user.

### 5.4 Connections

- `GET /connections` returns list of connections (only id-s).
- `GET /connections/requests` – returns incoming pending connection requests
- `POST /connections` – send connection request
- `PATCH /connections/{connectionId}` – accept/reject
- `DELETE /connections/{connectionId}` – disconnect or remove request

### 5.5 Auth 

- `POST /register`
- `POST /login`

JWT must be included in the Authorization header for protected routes:
```
  Authorization: Bearer<token>
```
## 6. Authentication & Security

- Passwords are stored as Bcrypt hashes.
- JWT contains minimal data (e.g. userId + expiration).
- Protected routes:
  - `/me`
  - `/recommendations`
  - `/connections`
  - `/chats/**`

- Email is private and must never be exposed in public endpoints.
- `/users/{id}` must return 404 if:
  - User does not exist
  - Authenticated user does not have permission to view it
### JWT claims
The JWT contains only the minimum claims needed by the application: subject, issuer, issuedAt, and expiresAt. The subject claim stores the user ID, which is sufficient for identifying the authenticated user in backend requests. Additional personal data such as email is intentionally not included, because JWT payloads are only signed, not encrypted, and can be decoded by clients or intermediaries. This keeps the token smaller and avoids exposing unnecessary private information.

## 7. Recommendation Algorithm (High-Level Design)

- Input:
    - active user `UserBio` + `UserProfile` + preferences.
- Steps:
1. Filter potential candidates:
   - Not self
   - Not already connected
   - Not previously dismissed
   - Within acceptable location range
2. Compute compatibility score:
   - Shared interests
   - Matching preferences
   - Age compatibility
   - Location proximity
   - Weighted scoring system
3. Filter out weak matches (below threshold).
4. Sort by score (descending).
5. Return top 10 user IDs. `id`.

## 8. Chat & Real-Time Communication

**REST:**
- `GET /chats` – Returns chat list sorted by `lastMessageAt` 
- `GET /chats/{chatId}/messages?page=...` – Paginated message history.
**WebSocket:**
- WebSocket endpoint: `/ws`
- Message mapping (example):
  - `/app/chat.sendMessage`
- Server broadcasts:
  - `/user/{id}/queue/messages`

Features:
- Real-time message delivery
- Unread message tracking
- Typing indicator (bonus)
- Online/offline indicator (bonus)

Each message:
- Is persisted in database.
- Updates chat’s lastMessageAt.
- Includes timestamp.

## 9. Database Seeding (Demo Users)

The system must allow:
- Dropping the database
- Reinitializing schema
- Loading at least 100 demo users with profiles and bios

Possible implementation:
- CommandLineRunner
- Dedicated seeding component
- SQL seed script
