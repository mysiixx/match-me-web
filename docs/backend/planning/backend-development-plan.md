# ArchetypeMatch Backend Development Plan

## Project Goal

Build a structured, secure, and scalable Spring Boot backend for the Match-Me application, implementing:

- User authentication (JWT-based)
- User profiles and bios
- Recommendation engine
- Connections system
- Chat functionality
- Seeder for test data

Development follows an incremental, testable, and modular approach.

---

# Phase 1 – Project Setup & Foundation

## Objectives
- Spring Boot project initialized
- Database connection working
- Basic health endpoint available

## Tasks

- Add dependencies:
    - Spring Web
    - Spring Data JPA
    - PostgreSQL Driver
    - Spring Security
    - Bean Validation
    - JWT library (e.g. jjwt)
- Configure `application.properties`
- Create a simple `GET /health` endpoint returning `"OK"`
- Verify DB connection and application startup

## Exit Criteria
Application runs successfully and connects to PostgreSQL without errors.

"Done"

---

# Phase 2 – Authentication & User Entity

## Objectives
- Users can register and login
- JWT authentication implemented
- Passwords securely hashed

## Data Model

### User
- id
- email (unique)
- passwordHash
- createdAt

## Endpoints

- `POST /auth/register`
- `POST /auth/login`

## Security Requirements

- Use BCrypt for password hashing
- Generate JWT on login
- Configure Spring Security filter for JWT validation
- Protect all endpoints except `/auth/**`

## Exit Criteria
User can register, login, receive JWT, and access protected endpoints.

"In Progress"

---

# Phase 3 – User Info Endpoints

## Objectives
Provide safe user data exposure.

## Endpoints

- `GET /me`
- `GET /users/{id}`

## Rules

- Do NOT expose email or passwordHash
- Use DTOs for response mapping

## Exit Criteria
Authenticated user can fetch their own data and view public data of others.

---

# Phase 4 – Profile, Bio & Location

## Objectives
Users can complete profile and matching-relevant data.

## Data Model

### UserProfile
- userId
- displayName
- aboutMe
- profileImageUrl

### UserBio
- userId
- interests
- personalityTraits
- hobbies
- preferences
- additionalDataPoints (minimum 5)

### Location
- city
- country (or coordinates)

## Endpoints

- `GET /me/profile`
- `PUT /me/profile`
- `GET /users/{id}/profile`

- `GET /me/bio`
- `PUT /me/bio`
- `GET /users/{id}/bio`

## Business Rule
User must complete profile and bio before accessing recommendations.

## Exit Criteria
Profile and bio can be created, updated, and retrieved correctly.

---

# Phase 5 – Recommendation Engine

## Objectives
Implement basic matching logic.

## Logic Requirements

Recommendations must:

- Exclude current user
- Exclude already connected users
- Exclude dismissed users
- Filter by location proximity
- Score candidates based on bio calculated score (hybrid similarity/weight balance)

## Data Model

### DismissedRecommendation
- userId
- dismissedUserId

## Endpoint

- `GET /recommendations`

Response: List of recommended user IDs (max 10).

## Exit Criteria
Authenticated user receives filtered and scored recommendations.

---

# Phase 6 – Connections System

## Objectives
Users can connect, accept, reject, and disconnect.

## Data Model

### Connection
- id
- user1Id
- user2Id
- status (REQUESTED, ACCEPTED, REJECTED, DISCONNECTED)
- createdAt
- updatedAt

Add uniqueness constraint to prevent duplicate connections.

## Endpoints

- `GET /connections`
- `POST /connections/{id}/request`
- `POST /connections/{id}/accept`
- `POST /connections/{id}/reject`
- `POST /connections/{id}/disconnect`

## Exit Criteria
Users can form and manage connections correctly.

---

# Phase 7 – Chat System (REST First)

## Objectives
Connected users can exchange messages.

## Data Model

### Chat
- id
- connectionId

### Message
- id
- chatId
- senderId
- content
- createdAt
- isRead

## Endpoints

- `GET /chats`
- `GET /chats/{id}/messages`
- `POST /chats/{id}/messages`

Include pagination for message retrieval.

## Exit Criteria
Messages can be sent, stored, and retrieved via REST.

---

# Phase 8 – Real-Time Communication (WebSocket)

## Objectives
Enable real-time chat updates.

## Features

- Real-time message delivery
- Typing indicator
- Online/offline status

Use Spring WebSocket with STOMP.

## Exit Criteria
Messages appear instantly without page refresh.

---

# Phase 9 – Seeder & Demo Data

## Objectives
Generate large-scale test data.

## Requirements

- 100+ users
- Profiles & bios
- Connections
- Chat messages

Implement using:
- CommandLineRunner
  or
- Dedicated seeder service

Seeder should be executable independently.

## Exit Criteria
Database can be populated with realistic demo data quickly.

---

# Architecture Guidelines

- Follow layered architecture:
    - Controller
    - Service
    - Repository
    - DTO
- Use validation annotations
- Use global exception handler
- Never expose entities directly
- Apply transaction boundaries properly

---

# Suggested Development Order (Practical Execution)

1. Project setup
2. Authentication
3. `/me` endpoint
4. Profile & Bio
5. Recommendations
6. Connections
7. Chat (REST)
8. WebSocket
9. Seeder

Do not proceed to next phase until the current phase works correctly.

---

# Definition of Done

Backend is considered complete when:

- All required endpoints work
- JWT security is enforced
- Recommendation system filters properly
- Connections flow is functional
- Chat supports pagination and real-time updates
- Seeder generates full demo dataset
- Code follows clean architecture principles

---

End of development plan.