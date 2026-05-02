export interface ChatSummary {
    id: number;
    otherUserId: number;
    displayName: string;
    lastMessage: string;
    lastMessageAt: string;
    unreadCount: number;
    profilePictureUrl: string;
    isOnline: boolean;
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
    id: string;
    text: string;
    sentAt: string;
    readAt: string;
}
