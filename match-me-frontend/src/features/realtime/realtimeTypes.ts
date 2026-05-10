import type {MessageRequest} from "../chat/chatTypes.ts";

export type RealtimeEventListener = (event: RealtimeEvent) => void;

export interface RealtimeContextType {
    seedUsers: (userIds: number[]) => void;
    isUserOnline: (userId: number) => boolean;
    setUserPresence: (userId: number, status: boolean) => void;
    connectionStatus: RealtimeConnectionStatus;
    subscribeToChat: (chatId: number) => void;
    addEventListener: (listener: RealtimeEventListener) => () => void;
    typingStarted: (chatId: number) => void;
    typingStopped: (chatId: number) => void;
}

export type RealtimeConnectionStatus =
    | "connecting"
    | "connected"
    | "disconnected"
    | "error";

export type UserPresenceStatusType = Partial<Record<number, boolean>>;

export type RealtimeEvent =
    | { type: "chat.updated"; payload: ChatUpdatedEvent }
    | { type: "message.sent"; payload: MessageSentEvent }
    | { type: "message.read"; payload: MessageReadEvent }
    | { type: "typing.started"; payload: TypingStartedEvent }
    | { type: "typing.stopped"; payload: TypingStoppedEvent }
    | { type: "user.online"; payload: UserOnlineEvent }
    | { type: "user.offline"; payload: UserOfflineEvent };

export type ChatUpdatedEvent = {
    chatId: number,
    lastMessage: string,
    lastMessageAt: string,
    lastMessageSenderId: number,
    unreadCount: number
}

export type MessageSentEvent = {
    chatId: number,
    message: MessageRequest
}

export type MessageReadEvent = {
    chatId: number,
    messageId: number,
    readAt: string | null
}

export type TypingStartedEvent = {
    chatId: number,
    userId: number,
    isTyping: true
}

export type TypingStoppedEvent = {
    chatId: number;
    userId: number;
    isTyping: false;
};

export type UserOnlineEvent = {
    userId: number,
    isOnline: true
}

export type UserOfflineEvent = {
    userId: number,
    isOnline: false
}