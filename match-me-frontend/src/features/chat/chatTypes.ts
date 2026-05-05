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
    text: string;
    sentAt: string;
    readAt: string | null;
}
export interface MessageRequest {
  "id": number;
  "chatId": number;
  "senderId": number;
  "content": string;
  "sentAt": string;
  "readAt": string; 
}

export interface userPresenceEvent {
    userId: number;
    isOnline: boolean;
}