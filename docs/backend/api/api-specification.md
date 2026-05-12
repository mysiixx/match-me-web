# API Specification

## 1. Overview

This document defines the shared API contracts for the Match-Me backend.

Rule:
If an API contract changes, this document must be updated first before implementation changes are merged.

Base principles:
- The API is REST-based.
- Authentication uses JWT.
- JWT authentication is stateless: tokens are not stored server-side; logout is handled client-side by removing the token.
- Endpoints must not return authentication-related data unless explicitly part of auth responses.
- User data must not leak private information.
- Profiles are only viewable when access rules allow it.

---

## 2. Authentication Rules

### Public endpoints
- `POST /register`
- `POST /login`

### Authenticated endpoints
- `GET /me`
- `GET /me/profile`
- `PATCH /me/profile` //partial update alowed
- `GET /me/bio`
- `PUT /me/bio` //partial update not alowed
  <br/><br/>
- `GET /users/{id}`
- `GET /users/{id}/profile`
- `GET /users/{id}/bio`
  <br/><br/>
- `GET /recommendations`
- `POST /recommendations/{targetUserId}/dismiss`
- `GET /connections`
- `GET /connections/requests`
- `POST /connections`
- `PATCH /connections/{connectionId}`
- `DELETE /connections/{connectionId}`
  <br/><br/>
- `GET /chats`
- `POST /chats`
- `GET /chats/{chatId}/messages`
- `POST /chats/{chatId}/messages`

### Access rules for user profile endpoints
A user profile may only be viewed if:
- the target user is recommended,
- there is an outstanding connection request,
- or the users are connected.

If the target user is not found, or the requester is not allowed to view the profile, return `404 Not Found`.

### Profile completion prerequisite
Users must complete their own profile before they can:
- get recommendations (`GET /recommendations`),
- create a connection request (`POST /connections`).

If the profile is incomplete, return `403 Forbidden`.

---

## 3. Common DTOs

### UserSummaryDto
```json
{
  "id": 12,
  "displayName": "Mia",
  "profilePictureUrl": "/uploads/avatars/12.jpg"
}
```
>profilePictureUrl contains a relative path to the stored avatar image.
Clients should prepend the API base URL when requesting the image.

---

### UserProfileDto
```json
{
  "id": 12,
  "displayName": "Mia",
  "firstName": "Mia",
  "lastName": "Stone",
  "profilePictureUrl": "/uploads/avatars/12.jpg",
  "city": "Tallinn",
  "birthDate": "1998-04-12",
  "aboutMe": "I enjoy live music and long walks.",
  "archetype": "Explorer"
}
```

---

### UserBioDto
```json
{
  "id": 12,
  "visionaryScore": 72,
  "challengerScore": 44,
  "architectScore": 65,
  "harmonizerScore": 81,
  "explorerScore": 90,
  "executorScore": 39
}
```

---

### RecommendationsResponseDto
```json
[
  {
    "id": 12,
    "score": 90.5   // Match percentage
  }
]
```

---

### DismissedRecommendationDto
```json
{
  "id": 55,
  "userId": 9,
  "dismissedUserId": 12,
  "dismissedAt": "2026-03-08T11:02:00Z"
}
```

---

### ConnectionResponse
```json
{
  "id": 7,
  "senderId": 12,
  "receiverId": 14,
  "status": "ACCEPTED",
  "createdAt": "2026-03-08T10:15:00Z",
  "updatedAt": "2026-03-08T10:15:00Z"
}
```

---

### ConnectionPendingResponse
```json
{
  "id": 7,
  "senderId": 12,
  "receiverId": 14,
  "status": "PENDING",
  "createdAt": "2026-03-08T10:15:00Z",
}
```

---

### ConnectionIdResponse
```json
{
  "id": 7
}
```

---

### ChatDto
```json
{
  "id": 4,
  "otherUserId": 12,
  "lastMessageAt": "2026-03-08T11:00:00Z",
  "unreadCount": 2
}
```

---

### MessageDto
```json
{
  "id": 31,
  "chatId": 4,
  "senderId": 12,
  "content": "Hello there!",
  "sentAt": "2026-03-08T11:02:00Z",
  "readAt": null
}
```

---

## 3.1 WebSocket / STOMP Contract

Real-time chat notifications use STOMP over WebSocket.

### Connection

- WebSocket handshake endpoint: `/ws/chat`
- Frontend client library: `@stomp/stompjs`
- STOMP application destination prefix: `/app`
- STOMP broker destination prefix: `/topic`

### Authentication

- WebSocket connections are allowed only for authenticated users.
- The frontend must send the JWT in the STOMP `CONNECT` frame headers.
- The backend must resolve the JWT into the authenticated user context before processing STOMP messages or subscriptions.

### Scope of WebSocket in Iteration 3

- Chat messages are created via REST, not via STOMP.
- `POST /chats/{chatId}/messages` persists the message.
- After a message is persisted, the backend broadcasts the new message to subscribers over WebSocket.
- WebSocket is also used for transient events such as typing indicators.

### Subscription destinations

- Chat message stream: `/topic/chats/{chatId}`

### Application destinations

- Typing events: `/app/chats/{chatId}/typing`

### WebSocket event payloads

#### Message broadcast

Uses the same structure as `MessageDto`.

#### TypingEventDto

```json
{
  "chatId": 4,
  "senderId": 12,
  "typing": true
}
```

---

## 4. Auth Endpoints
### POST /register

Registers a new user.

#### Request body
```json
{
  "email": "user@example.com",
  "password": "plain-text-password"
}
```
#### Response `201 Created`
```json
{
  "id": 101,
  "email": "user@example.com"
}
```
#### Errors
* `400 Bad Request` – invalid input
* `409 Conflict` – email already exists

#### Registration behavior

When a new user registers, the system automatically generates an initial
display name.

The generated display name is a non-sensitive placeholder and must not expose
the user's email address or other private authentication data.

Users may later change their display name through `PATCH /me/profile`.

A default placeholder profile image is assigned when a new user registers.

For all user-facing responses, `profilePictureUrl` must represent the effective profile image resolved by the backend.

Resolution priority:
1. Custom user-uploaded profile image
2. Archetype-based profile image, if available
3. Default placeholder image

---

### POST /login
Authenticates a user and returns a JWT.

#### Request body
```json
{
"email": "user@example.com",
"password": "plain-text-password"
}
```
#### Response `200 OK`
```json
{
"token": "jwt-token-here"
}
```

#### Errors

* `400 Bad Request` – invalid input
* `401 Unauthorized` – invalid credentials

---

## 5. User Endpoints
### GET /users/{id}

Returns public summary data for a user.

#### Response `200 OK`
```json
{
"id": 12,
"displayName": "Mia",
"profilePictureUrl": "/uploads/avatars/12.jpg"
}
```

---

### GET /users/{id}/profile

Returns profile information for a user.

### Response `200 OK`

Uses `UserProfileDto`.

---

### GET /users/{id}/bio

Returns bio data used for recommendations.

#### Response `200 OK`

Uses `UserBioDto`.

---

### GET /me

Shortcut for the authenticated user's own summary.

### GET /me/profile

Returns the authenticated user's own profile.

### PATCH /me/profile

Updates the authenticated user's profile.

Partial update is allowed.

#### Request body
```json
{
  "displayName": "Mia",
  "firstName": "Mia",
  "lastName": "Stone",
  "city": "Tallinn",
  "birthDate": "1998-04-12",
  "aboutMe": "I enjoy live music and long walks."
}
```
### GET /me/bio

Returns the authenticated user's own bio.

### PUT /me/bio

Creates or updates the authenticated user's bio.

#### Request body
```json
{
  "answers": [
    3, 8, 5,
    8, 3, 7,
    9, 2, 6,
    4, 8, 2,
    5, 9, 3,
    7, 10, 4
  ]
}
```
---

## 6. Recommendation Endpoints
### GET /recommendations

Returns a maximum of 10 recommendation IDs ordered by strongest match first.

#### Response `200 OK`
```json
[
  { "id": 12 },
  { "id": 44 },
  { "id": 19 }
]
```
Notes:
* Returns only IDs.
* Maximum 10 results.
* Results are ordered by strongest match first.
* Results must exclude users already dismissed by the authenticated user.
* Results must exclude already connected users.
* Requires completed profile, otherwise `403 Forbidden`.
* Refreshes the authenticated user's stored recommendation snapshot before returning the response.
* Uses `RecommendationsResponseDto`, ordered by strongest match first.

### POST /recommendations/{targetUserId}/dismiss

Marks a recommendation as dismissed for the authenticated user.

#### Response `204 No Content`
Notes:
* Creates a dismiss record for the authenticated user if one does not already exist.
* After dismissal, the authenticated user's stored recommendation snapshot is refreshed.
* A dismissed user must not be returned again by `GET /recommendations` for that same user.
* If `targetUserId` does not exist, return `404 Not Found`.
* If `targetUserId` is the authenticated user, return `400 Bad Request`.

---
## 7. Connection Endpoints
### GET /connections

Returns accepted connections with connectionId and profile IDs.

#### Response `200 OK`
```json
[
  {
    "id": 5
  }
]
```

Notes:
* Used by clients to present active connections.
* Returns only `ACCEPTED` requests.
* Uses `ConnectionIdResponse`.


### GET /connections/requests

Returns outstanding incoming connection requests for the authenticated user.

#### Response `200 OK`
```json
[
  {
    "id": 7,
    "senderId": 12,
    "receiverId": 14,
    "status": "PENDING",
    "createdAt": "2026-03-08T10:15:00Z"
  }
]
```

Notes:
* Used by clients to present accept/dismiss actions.
* Returns only `PENDING` requests.
* Uses `ConnectionPendingResponse`.

### POST /connections

Creates a new connection request.

#### Request body
```json
{
  "targetUserId": 14
}
```
#### Response `201 Created`
```json
{
  "id": 7,
  "senderId": 12,
  "receiverId": 14,
  "status": "PENDING",
  "createdAt": "2026-03-08T10:15:00Z",
  "updatedAt": "2026-03-08T10:15:00Z"
}
```
Notes:
* Requires completed profile, otherwise `403 Forbidden`.
* Requests use `ConnectionCreateRequest`
* Response uses `ConnectionResponse`

### PATCH /connections/{connectionId}

Updates connection status.

#### Request body
```json
{
  "status": "ACCEPTED"
}
```
Allowed values:
* ACCEPTED
* REJECTED

#### Response `200 OK`
```json
{
  "id": 7,
  "senderId": 12,
  "receiverId": 14,
  "status": "PENDING",
  "createdAt": "2026-03-08T10:15:00Z",
  "updatedAt": "2026-03-08T10:15:00Z"
}
```

Notes:
* Requests use `ConnectionUpdateRequest`
* Response uses `ConnectionResponse`

### DELETE /connections/{connectionId}

Disconnects users or removes a connection request.

#### Response `204 No Content`

---

## 8. Chat Endpoints
### GET /chats

Returns all chats for the authenticated user, ordered by most recent first.

#### Response `200 OK`
```json
[
{
"id": 4,
"otherUserId": 12,
"lastMessageAt": "2026-03-08T11:00:00Z",
"unreadCount": 2
}
]
```

### POST /chats

Starts or resumes a chat between connected users.

#### Request body
```json
{
"targetUserId": 12
}
```

Response `200 OK`

Uses `ChatDto`.

---

## 9. Message Endpoints
### GET /chats/{chatId}/messages

Returns paginated message history for a chat.

#### Query params
* page – zero-based page number
* size – page size

#### Response `200 OK`
```json
{
"items": [
{
"id": 31,
"chatId": 4,
"senderId": 12,
"content": "Hello there!",
"sentAt": "2026-03-08T11:02:00Z",
"readAt": null
}
],
"page": 0,
"size": 20,
"totalItems": 1,
"totalPages": 1
}
```

### POST /chats/{chatId}/messages

Sends a new message.

#### Request body
```json
{
"content": "Hello there!"
}
```
#### Response `201 Created`

Uses `MessageDto`.

---

## 10. Error Responses
### Standard error format
```json
{
  "detail": "One or more fields are invalid.",
  "instance": "/login",
  "status": 400,
  "title": "Validation Failed",
  "timestamp": "2026-03-15T14:53:04.083520282+02:00",
  "errors": {
    "password": [
      "Password is required"
    ],
    "email": [
      "Email is required"
    ]
  }
}
```
Common statuses:
* `400 Bad Request`
* `401 Unauthorized`
* `403 Forbidden`
* `404 Not Found`
* `409 Conflict`
* `500 Internal Server Error`

---

## 11. Real-Time Events

Real-time chat must not rely on polling.

WebSocket events:

* `message.sent`
* `message.read`
* `chat.updated`
* `typing.started`
* `typing.stopped`
* `user.online`
* `user.offline`

Required runtime behavior:
* When a new message is received, unread notification must update for the recipient.
* When a new message is received, chats must be reordered by most recent activity.
* If the recipient currently has that chat open, the new message must appear immediately in the chat view.
* Each message payload must include message timestamp (`sentAt`).

Minimum event payload contracts:
* `message.sent`: `{ chatId, message: MessageDto }`
* `message.read`: `{ chatId, messageId, readAt }`
* `chat.updated`: `{ chatId, lastMessageAt, unreadCount }`
* `typing.started`: `{ chatId, userId }`
* `typing.stopped`: `{ chatId, userId }`
* `user.online`: `{ userId, isOnline: true }`
* `user.offline`: `{ userId, isOnline: false }`
