import {authenticatedRequest} from "./request.ts";

export interface ChatSummary {
    id: number;
    displayName: string;
    lastMessage: string;
    lastMessageAt: string;
    unreadCount: number;
    profilePictureUrl: string;
}

interface ChatRequest {
    id: number;
    otherUserId: number;
    lastMessageAt: string;
    unreadCount: number;
}
interface UserRequest {
    id: number;
    displayName: string;
    profilePictureUrl: string;
}

interface Message {
    id: string;
    text: string;
    sentAt: string;
    readAt: string;
}

export async function getChats(token: string | null): Promise<ChatSummary[]> {

    if (token == null) return;
    
    const chatsList: ChatSummary [] = [];
    const chats: ChatRequest[] = await authenticatedRequest("/chats", "GET", token, "json");
    for (const chat of chats) {
        const otherUser: UserRequest = await authenticatedRequest(`/users/${chat.otherUserId}`, "GET", token, "json");

        const chatElement: ChatSummary = {
            id: chat.id,
            displayName: otherUser.displayName,
            lastMessage: await getLastMessage(token, chat.id),
            lastMessageAt: chat.lastMessageAt,
            unreadCount: chat.unreadCount,
            profilePictureUrl: otherUser.profilePictureUrl
        };
        chatsList.push(chatElement);
    }
    return chatsList;
}

async function getLastMessage(token: string, chatId: number): Promise<string> {
    const lastMessage = await authenticatedRequest(`/chats/${chatId}/messages?page=0&size=1`, "GET", token, "json");
    return lastMessage.items.length > 0 ? lastMessage.items[0].content : "No messages yet.";
}