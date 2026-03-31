# Match-Me Frontend Development Plan (Team Version)

## Project Goal

Build a responsive, secure, and testable React + TypeScript frontend for the Match-Me application, with:

- JWT-based authentication flow
- Profile and bio editing
- Recommendation browsing
- Connections management
- Real-time chat UI
- Review-friendly location input fallback

This plan is optimized for a team of **3 developers** working in parallel.

---

## 0. Shared Design & Frontend Contracts (Pre-work)

**Goal:** Agree on app structure, route behavior, and API usage before implementation so the team can work in parallel with minimal blocking.

### Deliverables

- Frontend architecture overview:
  - pages
  - shared layout
  - route guards
  - API layer
  - real-time layer
- Route map covering at minimum:
  - `/login`
  - `/register`
  - `/profile`
  - `/bio`
  - `/recommendations`
  - `/connections`
  - `/chats`
  - `/chats/:chatId`
- Shared TypeScript types for:
  - authenticated user
  - profile
  - bio
  - recommendation item
  - connection request
  - connection summary
  - chat
  - message
- UI state rules for:
  - loading
  - empty states
  - validation errors
  - unauthorized responses
  - incomplete profile / bio flow
- API contract mapping based on backend endpoints:
  - which page calls which endpoint
  - required request/response DTO assumptions
- Basic design system decisions:
  - spacing scale
  - colors
  - typography
  - reusable form controls
  - reusable card/list patterns

> **Rule:** If backend request/response assumptions change, update the shared frontend API mapping before feature work continues.

---

## Team Roles / Workstreams

These are main responsibility areas, not strict silos.

- **Developer 1 – App Shell, Auth & Shared Infrastructure**
  - React app setup, routing, auth state, API client, route protection, global UI states.
- **Developer 2 – Profile, Bio & Recommendations**
  - Profile completion flow, bio forms, recommendation list and dismiss/connect actions.
- **Developer 3 – Connections & Chat**
  - Connections screens, chat list, chat room UI, WebSocket integration, typing/online indicators later.

---

## Iteration 1 – Frontend Foundation & Minimal User Flow

### Global Objectives

- React app initialized and runnable
- Shared routing and layout in place
- Auth flow working end-to-end
- Minimal authenticated shell available for later features

### Developer 1 – App Setup & Authentication

- Initialize frontend project with:
  - React
  - TypeScript
  - routing
  - HTTP client
- Set up folder structure, for example:
  - `app`
  - `pages`
  - `features`
  - `components`
  - `api`
  - `hooks`
  - `types`
- Implement:
  - app router
  - auth context/store
  - JWT persistence strategy
  - logout behavior
  - protected route wrapper
- Build screens:
  - login page
  - register page
- Connect to backend endpoints:
  - `POST /register`
  - `POST /login`
  - `GET /me`
- Add global handling for:
  - 401 responses
  - network failure
  - initial auth check on app load

### Developer 2 – Shared Form System & Profile Skeleton

- Create reusable form building blocks:
  - text input
  - textarea
  - select / radio group if needed
  - validation message
  - submit state button
- Build profile page skeleton:
  - loading state
  - empty state
  - edit mode
- Prepare API integration for:
  - `GET /me/profile`
  - `PATCH /me/profile`
- Define shared profile types and mapping helpers
- Add placeholder avatar behavior and image preview plan

### Developer 3 – Shared Navigation & Authenticated Layout

- Build authenticated app shell:
  - top navigation or side navigation
  - page container
  - responsive mobile navigation
- Implement route placeholders for:
  - recommendations
  - connections
  - chats
- Create shared status components:
  - full-page loader
  - inline loader
  - empty state card
  - error state panel
- Build notification badge placeholder for future unread chat state

### Iteration 1 Exit Criteria

- User can register, log in, refresh the app, and remain authenticated.
- Protected routes redirect correctly when unauthenticated.
- Shared layout and navigation exist.
- Profile page skeleton is connected to real API or mocked fallback if endpoint details still shift.

---

## Iteration 2 – Profile Completion, Bio & Recommendation Flow

### Global Objectives

- User can complete profile and bio in the UI
- Recommendations page works against backend
- Main matching flow is usable end-to-end

### Developer 1 – API Layer & Validation Consistency

- Create centralized API client utilities:
  - auth header injection
  - typed request helpers
  - error normalization
- Add reusable form validation approach for auth/profile/bio
- Implement app-level user bootstrap logic:
  - load `/me`
  - load completion-critical data if needed
  - route user toward profile/bio completion when incomplete
- Document frontend assumptions for incomplete recommendation eligibility

### Developer 2 – Profile, Bio & Recommendations

- Finish profile editing screen:
  - display name
  - about me
  - profile image upload if backend is ready
- Build bio screen:
  - fetch current bio
  - save bio
  - validation and completion messaging
- Connect to endpoints:
  - `GET /me/bio`
  - `PUT /me/bio`
- Build recommendations screen:
  - fetch recommendation IDs
  - fetch per-user summary/profile/bio data as needed
  - render recommendation cards
  - dismiss action
  - connect action
- Connect to endpoints:
  - `GET /recommendations`
  - `POST /recommendations/{targetUserId}/dismiss`
  - user/profile/bio detail endpoints needed for display

### Developer 3 – Connection Request Entry Points

- Add recommendation-to-connection action flow:
  - send request
  - optimistic or pessimistic update handling
- Build connection requests screen:
  - incoming pending requests
  - accept / reject controls
- Build accepted connections list screen
- Connect to endpoints:
  - `GET /connections`
  - `GET /connections/requests`
  - `POST /connections`
  - `PATCH /connections/{connectionId}`
  - `DELETE /connections/{connectionId}`
- Add shared user card variants for:
  - recommendation
  - pending request
  - active connection

### Iteration 2 Exit Criteria

- User can complete profile and bio through the frontend.
- User can browse recommendations and dismiss/connect from UI.
- User can view pending requests and accepted connections.
- Main recommendation flow is demonstrable without Postman.

---

## Iteration 3 – Chat UX, Real-Time Layer & Notification Behavior

### Global Objectives

- Connected users can browse chats and messages
- Real-time message updates work
- Chat is usable on desktop and mobile

### Developer 1 – Real-Time Infrastructure

- Add WebSocket/STOMP client integration
- Centralize connection lifecycle handling:
  - connect on authenticated session
  - reconnect strategy
  - disconnect on logout
- Define frontend event handling for:
  - new message
  - chat updated
  - typing started/stopped
  - online/offline status
- Provide shared hooks/utilities for subscriptions

### Developer 2 – Chat List & Message History UI

- Build chat list screen:
  - latest chats first
  - unread indicators
  - empty state
- Build chat room screen:
  - paginated message history
  - timestamps
  - scroll behavior
  - composer input
- Connect REST endpoints:
  - `GET /chats`
  - `GET /chats/{id}/messages`
  - `POST /chats/{id}/messages`

### Developer 3 – Live Chat Behaviors

- Wire WebSocket events into chat list and chat room
- Implement:
  - live incoming message render
  - chat reordering on latest activity
  - unread badge updates
  - typing indicator
  - online/offline indicator if backend support is ready
- Ensure only one chat history per connected pair is represented clearly in UI
- Add fallback behavior if WebSocket disconnects:
  - visible status
  - retry path

### Iteration 3 Exit Criteria

- Connected users can open chats, read history, and send messages.
- New messages appear without polling.
- Chat ordering and unread indicators update in real time.
- Typing state works if backend event support is available.

---

## Iteration 4 – Review Readiness, Location UX & Polish

### Global Objectives

- Application is review-ready
- Geolocation-related UX is demonstrable without fragile setup
- UI is responsive and consistent

### Developer 1 – Deployment & Environment Readiness

- Prepare environment configuration for:
  - local development
  - deployed review environment
- Ensure frontend can target:
  - local backend
  - deployed backend
- Document environment variables and startup flow
- If frontend is embedded into Spring Boot later, define build integration steps

### Developer 2 – Location Preferences & Review Fallback UX

- Design location settings UI for future proximity filtering:
  - browser location button
  - manual coordinate entry fallback
  - optional map-based picker later
  - maximum radius preference
- Make review flow usable even without browser geolocation:
  - fixed demo coordinates
  - manual input path
- Clearly label location source in UI if useful:
  - browser
  - manual

### Developer 3 – Responsive Polish & Demo Readiness

- Audit mobile and desktop layouts:
  - auth
  - profile/bio
  - recommendations
  - connections
  - chat
- Improve:
  - spacing consistency
  - touch targets
  - loading transitions
  - empty states
- Prepare a reviewer demo path:
  - sample user journey
  - predictable screens
  - seeded-data assumptions

### Iteration 4 Exit Criteria

- Application is usable on mobile and desktop.
- Reviewer can exercise key flows through the UI.
- Location-related functionality has a safe fallback path for review.
- Deployment and environment instructions are documented.

---

## Suggested Parallelization Rules

- Keep API request code out of page components where possible.
- Agree early on shared TypeScript types and naming.
- Prefer feature folders with clear ownership.
- Merge shared UI primitives early to reduce later conflicts.
- Do not block on final visual polish before wiring feature behavior.
- Use mock data or stub states temporarily only when a backend contract is still moving.

---

## Suggested Frontend Folder Ownership

- **Developer 1**
  - `src/app`
  - `src/api`
  - `src/auth`
  - shared route guards
- **Developer 2**
  - `src/features/profile`
  - `src/features/bio`
  - `src/features/recommendations`
- **Developer 3**
  - `src/features/connections`
  - `src/features/chat`
  - notification-related UI state

Shared ownership:

- `src/components/ui`
- `src/types`
- `src/lib`

---

## Risks To Watch Early

- Backend endpoints may exist but still evolve in shape; frontend must isolate API mapping.
- Recommendation page may require multiple chained requests because `/recommendations` returns IDs only.
- Auth, route guards, and WebSocket authentication must be decided consistently early.
- Chat UX complexity grows quickly if unread state and live events are added late.
- Geolocation should not become a blocker for the main frontend MVP.

---

## Recommended MVP Definition

The frontend MVP should demonstrate this exact user journey:

1. User registers or logs in
2. User fills in profile
3. User fills in bio
4. User opens recommendations
5. User sends or accepts a connection
6. User opens a chat and exchanges messages

If this flow works reliably, later improvements such as location filters, typing polish, and advanced responsive tuning can be added safely.
