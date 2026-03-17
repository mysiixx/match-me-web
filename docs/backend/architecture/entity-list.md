# Entity List
## User

Represents a registered account in the system.

Key fields
* `userId` (PK)
* `email`
* `passwordHash`
* `createdAt`

Relations
* One-to-one with **UserProfile**
* One-to-one with **UserBio**
* One-to-many with **Connection**
* One-to-many with **Chat**
* One-to-many with **Message**
---
## UserProfile

Stores public profile information displayed to other users.

Key fields
* `userId` (PK, FK → users.userId)
* `displayName`
* `firstName`
* `lastName`
* `profilePictureUrl`
* `location`
* `birthDate`
* `aboutMe`
* `archetype`

Relations
* One-to-one with **User**
* Used in **recommendation results**
---
## UserBio

Stores the archetype personality test results.

Key fields
* `userId` (PK, FK → users.userId)
* `visionaryScore`
* `challengerScore`
* `architectScore`
* `harmonizerScore`
* `explorerScore`
* `executorScore`

Relations
* One-to-one with **User**

Purpose

Used by the recommendation engine to calculate compatible matches.

---
## Connection

Represents a relationship request between two users.

Key fields
* `connectionId` (PK)
* `senderId` (FK → users.userId)
* `receiverId` (FK → users.userId)
* `status` (ENUM: PENDING, ACCEPTED, REJECTED)
* `createdAt`
* `updatedAt`

Constraints

`UNIQUE(sender_id, receiver_id)`

Rule

User pairs are always stored in a consistent order to prevent duplicates.

---
## Chat

Represents a chat conversation between two connected users.

Key fields
* `chatId` (PK)
* `connectionId` (FK → connection.connectionId)
* `createdAt`


Relations
* One-to-many with **Message**

---
## Message

Represents a single message sent inside a chat.

Key fields
* `messageId` (PK)
* `chatId` (FK → chat.chatId)
* `senderId` (FK → users.userId)
* `content`
* `sentAt`
* `readAt`

Relations
* Many messages belong to one **Chat**

---
## DismissedRecommendation

Represents a per-user dismiss decision for recommendation feed filtering.

Key fields
* `id` (PK)
* `userId` (FK → users.userId)
* `dismissedUserId` (FK → users.userId)
* `dismissedAt`

Constraints
* `UNIQUE(userId, dismissedUserId)`

Purpose
* Ensures dismissed profiles are not returned again in `/recommendations`.
* Independent from **Connection** status transitions (e.g. `REJECTED`).
