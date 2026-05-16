# Welcome Home Page Plan

## Goal

Create a general public welcome/home page for Match Me. The page should introduce the app, connect naturally to login/register, and adapt based on authentication state.

If the user is not logged in, the page should offer sign in and registration. The auth flow can open in a modal instead of immediately navigating away. If the user is already logged in, login/register actions should be hidden and replaced with app actions such as continuing to profile, discovery, or onboarding.

## Current Codebase State

- `/login` currently renders a full-page login/register form in `LoginPage`.
- `/` currently redirects authenticated users to `/profile` inside protected routing.
- `AuthProvider` already exposes `isAuthenticated`, `isAuthLoading`, `userSummary`, `login`, and `logout`.
- `handleLoginSubmit` and `handleRegisterSubmit` currently navigate to `/profile` after success.
- There is no public home route yet.

## Recommended MVP Approach

Build a public `/` welcome page and keep `/login` as a fallback/direct auth route.

Extract the existing login/register form into a reusable component, then use it in both:

- `LoginPage` as a full-page auth screen.
- `WelcomePage` inside a modal/dialog.

This avoids duplicating auth form logic and keeps routing simple.

## Step-by-Step Plan

### 1. Decide Routing Behavior

Update the app router so `/` is public and renders `WelcomePage`.

Recommended routes:

- `/` -> `WelcomePage`
- `/login` -> existing full-page auth route
- `/profile`, `/bio`, `/discovery`, `/friends`, `/chats` -> protected routes

Do not force logged-in users away from `/`. Instead, let the welcome page detect auth state and show "Continue" actions.

### 2. Create `WelcomePage`

Add a new page:

- `src/pages/welcome/WelcomePage.tsx`

The page should:

- Use `useAuth()` to check `isAuthenticated`, `isAuthLoading`, and `userSummary`.
- Show public introductory content for all users.
- Show login/register actions only when unauthenticated.
- Show app navigation actions when authenticated.

Recommended authenticated actions:

- `Go to profile`
- `Find matches`
- `Open chats`

Recommended unauthenticated actions:

- `Sign in`
- `Create account`

### 3. Extract Auth Form Component

Move the form logic from `LoginPage` into a reusable component:

- `src/pages/login/components/AuthForm.tsx`

Suggested props:

- `initialMode: "Sign In" | "Register"`
- `onSuccess?: () => void`
- `redirectOnSuccess?: boolean`

Behavior:

- In `/login`, keep the current redirect to `/profile`.
- In the welcome modal, close the modal after success and optionally navigate to `/profile` or show authenticated home actions.

This keeps login/register validation and API error handling in one place.

### 4. Refactor `LoginPage`

After extracting `AuthForm`, make `LoginPage` mostly layout:

- Centered page container.
- Logo.
- `AuthForm`.

Keep `/login` useful for direct links, browser refreshes, and users who prefer a full page instead of modal auth.

### 5. Add Auth Modal To Welcome Page

Use MUI `Dialog` for the modal.

State needed in `WelcomePage`:

- `authDialogOpen`
- `authMode`

Interaction:

- Clicking `Sign in` opens dialog with `initialMode="Sign In"`.
- Clicking `Create account` opens dialog with `initialMode="Register"`.
- Successful login/register closes dialog.
- If auth state updates successfully, login/register buttons disappear.

### 6. Design Welcome Page Content

Keep the page focused and app-like, not a heavy marketing site.

Suggested sections:

- Hero section with Match Me name, short value proposition, and primary actions.
- Short "how it works" section:
  - Create profile.
  - Answer personality questions.
  - Discover nearby compatible people.
- Optional trust/privacy section:
  - Location is used for nearby recommendations.
  - Users can provide city fallback.

Use real app concepts, not placeholder marketing text.

### 7. Authenticated State UX

When authenticated:

- Hide `Sign in` and `Create account`.
- Show user display name if available.
- Show primary action based on onboarding status if possible.

Optional enhancement:

- Wrap authenticated welcome content in `OnboardingProvider`.
- If onboarding is incomplete, show `Complete profile`.
- If onboarding is complete, show `Find matches`.

For MVP, simple authenticated actions are enough.

### 8. Navigation And Layout Integration

Decide whether public welcome page uses the authenticated top nav.

Recommended MVP:

- Public welcome page has its own lightweight header.
- Authenticated app pages keep `AuthenticatedLayout`.

Header behavior:

- Unauthenticated: logo/name plus `Sign in` and `Create account`.
- Authenticated: logo/name plus `Profile`, `Discovery`, and user menu or logout.

### 9. Visual Asset Plan

Use an existing asset first:

- `public/logo.png`

If the welcome page needs a stronger hero image later, add a generated or designed bitmap asset. Do not block MVP on a custom illustration.

### 10. Accessibility And Responsiveness

Ensure:

- Dialog has a clear title.
- Primary actions are keyboard accessible.
- Buttons do not wrap awkwardly on mobile.
- Hero content fits on small screens.
- Logged-in and logged-out states are both usable on mobile.

### 11. Test Plan

Manual checks:

- Unauthenticated user opens `/` and sees sign in/register actions.
- Sign in opens modal.
- Register opens modal.
- Auth form errors render correctly inside modal.
- Successful sign in hides auth actions.
- Successful register hides auth actions.
- Logged-in user refreshing `/` keeps authenticated actions after auth validation.
- `/login` still works as a standalone page.
- Protected routes still redirect unauthenticated users.

Optional automated tests:

- Render `WelcomePage` unauthenticated and assert auth actions are visible.
- Render `WelcomePage` authenticated and assert auth actions are hidden.
- Test `AuthForm` mode toggle.

## Implementation Order

1. Extract reusable `AuthForm` from `LoginPage`.
2. Refactor `LoginPage` to use `AuthForm`.
3. Add `WelcomePage`.
4. Change `/` route to render `WelcomePage` publicly.
5. Add MUI auth dialog to `WelcomePage`.
6. Add authenticated/unauthenticated conditional actions.
7. Polish responsive layout.
8. Run frontend build/lint and manually test auth flows.

## Open Decisions

- After modal login/register, should the user stay on welcome page or navigate directly to `/profile`?
- Should authenticated welcome page use onboarding status to choose the primary CTA?
- Should the modal auth form include password confirmation for registration later?
- Should the public header include a persistent login button or only hero actions?
