import {authenticatedRequest} from "./request.ts";
import type {ChatRequest, ChatSummary, UserRequest, MessageRequest} from "../features/chat/chatTypes.ts";


export async function getChats(token: string | null): Promise<ChatSummary[] | undefined> {

    if (token == null) return;
    
    const chatsList: ChatSummary [] = [];
    const chats: ChatRequest[] = await authenticatedRequest("/chats", "GET", token, "json");
    for (const chat of chats) {
        const otherUser: UserRequest = await authenticatedRequest(`/users/${chat.otherUserId}`, "GET", token, "json");
        const lastMessage: MessageRequest | null = await getLastMessage(token, chat.id)
        const chatElement: ChatSummary = {
            id: chat.id,
            otherUserId: otherUser.id,
            displayName: otherUser.displayName,
            lastMessage: lastMessage? lastMessage.content : "",
            lastMessageAt: chat.lastMessageAt,
            lastMessageSenderId: lastMessage? lastMessage.senderId : null,
            unreadCount: chat.unreadCount,
            profilePictureUrl: otherUser.profilePictureUrl,
        };
        chatsList.push(chatElement);
    }
    return chatsList;
}

async function getLastMessage(token: string, chatId: number): Promise<MessageRequest | null> {
    const lastMessage = await authenticatedRequest(`/chats/${chatId}/messages?page=0&size=1`, "GET", token, "json");
    return lastMessage.items.length > 0 ? lastMessage.items[0] : null;
}