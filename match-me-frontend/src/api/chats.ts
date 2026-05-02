import {authenticatedRequest} from "./request.ts";
import type {ChatRequest, ChatSummary, UserRequest} from "../features/chat/chatTypes.ts";


export async function getChats(token: string | null): Promise<ChatSummary[]> {

    if (token == null) return;
    
    const chatsList: ChatSummary [] = [];
    const chats: ChatRequest[] = await authenticatedRequest("/chats", "GET", token, "json");
    for (const chat of chats) {
        const otherUser: UserRequest = await authenticatedRequest(`/users/${chat.otherUserId}`, "GET", token, "json");

        const chatElement: ChatSummary = {
            id: chat.id,
            otherUserId: otherUser.id,
            displayName: otherUser.displayName,
            lastMessage: await getLastMessage(token, chat.id),
            lastMessageAt: chat.lastMessageAt,
            unreadCount: chat.unreadCount,
            profilePictureUrl: otherUser.profilePictureUrl,
            isOnline: false
        };
        chatsList.push(chatElement);
    }
    return chatsList;
}

async function getLastMessage(token: string, chatId: number): Promise<string> {
    const lastMessage = await authenticatedRequest(`/chats/${chatId}/messages?page=0&size=1`, "GET", token, "json");
    return lastMessage.items.length > 0 ? lastMessage.items[0].content : "No messages yet.";
}