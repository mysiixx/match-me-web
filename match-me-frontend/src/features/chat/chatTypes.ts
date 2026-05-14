export interface ChatSummary {
    id: number;
    otherUserId: number;
    displayName: string;
    lastMessage: string;
    lastMessageAt: string;
    lastMessageSenderId: number | null;
    unreadCount: number;
    profilePictureUrl: string;
}

export interface ChatRequest {
    id: number;
    otherUserId: number;
    lastMessageAt: string;
    unreadCount: number;
}
export interface UserRequest {
    id: number;
    displayName: string;
    profilePictureUrl: string;
}

export interface Message {
    id: number;
    senderId: number;
    content: string;
    sentAt: string;
    readAt: string | null;
}

export interface Messages {
    messages: Message[];
    page: number;
    hasMore: boolean;
}

export interface MessagesRequest {
    items: MessageRequest[];
    page: number;
    size: number;
    totalItems: number;
    totalPages: number;
}

export interface MessageRequest {
    "id": number;
    "chatId": number;
    "senderId": number;
    "content": string;
    "sentAt": string;
    "readAt": string | null;
}

export interface userPresenceEvent {
    userId: number;
    isOnline: boolean;
}

export interface createChatResponse {
    "id": number;
    "otherUserId": number;
    "lastMessageAt": string;
    "unreadCount": number;
}