import {authenticatedRequest} from "./request.ts";
import type {
    ChatRequest,
    ChatSummary, createChatResponse,
    MessageRequest,
    Messages,
    MessagesRequest,
    UserRequest
} from "../features/chat/chatTypes.ts";

export type PresenceResponse = Record<number, boolean>;

export async function getChatsPresence(token: string | null): Promise<PresenceResponse | undefined> {
    if (token == null) return;

    return await authenticatedRequest("/chats/presence", "GET", token, "json");
}

export async function getChats(token: string | null): Promise<ChatSummary[] | undefined> {

    if (token == null) return;

    const chatsList: ChatSummary[] = [];
    const chats: ChatRequest[] = await authenticatedRequest("/chats", "GET", token, "json");
    for (const chat of chats) {
        const otherUser: UserRequest = await authenticatedRequest(`/users/${chat.otherUserId}`, "GET", token, "json");
        const lastMessage: MessageRequest | null = await getLastMessage(token, chat.id)
        const chatElement: ChatSummary = {
            id: chat.id,
            otherUserId: otherUser.id,
            displayName: otherUser.displayName,
            lastMessage: lastMessage ? lastMessage.content : "",
            lastMessageAt: chat.lastMessageAt,
            lastMessageSenderId: lastMessage ? lastMessage.senderId : null,
            unreadCount: chat.unreadCount,
            profilePictureUrl: otherUser.profilePictureUrl,
        };
        chatsList.push(chatElement);
    }
    return chatsList;
}

async function getLastMessage(token: string | null, chatId: number): Promise<MessageRequest | null> {
    if (token == null) return null;
    const lastMessage = await authenticatedRequest(`/chats/${chatId}/messages?page=0&size=1`, "GET", token, "json");
    return lastMessage.items.length > 0 ? lastMessage.items[0] : null;
}

export async function sendMessage(token: string | null, chatId: string, content: string): Promise<MessageRequest | undefined> {
    if (token == null) return;
    if (!content.trim()) return;

    return await authenticatedRequest(
        `/chats/${chatId}/messages`,
        "POST",
        token,
        "json",
        {content: content}
    );
}

export async function getMessages(token: string | null, chatId: number, page?: number, size?: number): Promise<Messages | undefined> {
    if (token == null) return;

    const messages: MessagesRequest = await authenticatedRequest(
        `/chats/${chatId}/messages?page=${page}&size=${size}`,
        "GET",
        token,
        "json"
    );

    return {
        messages: [...messages.items].reverse().map((message) => ({
            id: message.id,
            senderId: message.senderId,
            content: message.content,
            sentAt: message.sentAt,
            readAt: message.readAt,
        })),
        page: messages.page,
        hasMore: messages.page + 1 < messages.totalPages,
    };
}

export async function markChatAsRead(token: string | null, chatId: number) {
    if (token == null) return;

    await authenticatedRequest(
        `/chats/${chatId}/read`,
        "POST",
        token,
        "none"
    );
}

export async function createOrResumeChat(token: string | null, targetUserId: number):Promise<createChatResponse | undefined> {
    if (token == null) return;

    return await authenticatedRequest(
        `/chats`,
        "POST",
        token,
        "json",
        {
            "targetUserId": targetUserId
        }
    );
}