import type { RealtimeConnectionStatus, RealtimeEvent } from "./realtimeTypes.ts";
import { Client } from "@stomp/stompjs"
import { WS_BASE_URL } from "../../config/realtime";

// This client currently treats chat subscriptions as connection-scoped: when the
// STOMP client disconnects, the backend session ends and those subscriptions are
// dropped with it. If we later need to leave a single chat while keeping the
// socket connected, keep the StompSubscription objects returned by subscribe()
//const subscriptionsByChatId = new Map<number, StompSubscription[]>();
// and add an unsubscribeFromChat(chatId) method.

export const createWsClient = (token: string, userId: number, onEvent: (event: RealtimeEvent) => void
    , onStatusChange: (status: RealtimeConnectionStatus) => void) => {
    const desiredChatIds = new Set<number>();
    let isConnected = false;

    const stompClient = new Client({
        brokerURL: WS_BASE_URL,
        connectHeaders: {
            Authorization: `Bearer ${token}`,
        },
        debug: (message) => {
            console.log("[stomp]", message);
        },
        onConnect: () => {
            isConnected = true;
            onStatusChange("connected");
            if (desiredChatIds.size > 0) {
                for (const chatId of desiredChatIds) {
                    subscribeToChat(chatId);
                }
            }
        },
        onDisconnect: () => {
            onStatusChange("disconnected");
            isConnected = false;
        },
        onStompError: () => {
            onStatusChange("error");
            isConnected = false;
        },
        onWebSocketError: () => {
            onStatusChange("error");
            isConnected = false;
        },
        reconnectDelay: 5000,
    });

    const connect = () => {
        onStatusChange("connecting");
        stompClient.activate();
    }

    const disconnect = async () => {
        await stompClient.deactivate();
        desiredChatIds.clear();
    }

    const subscribeToChat = (chatId: number): void => {
        desiredChatIds.add(chatId);
        if (!isConnected) return;

        stompClient.subscribe(`/topic/users/${userId}/chats/${chatId}/chat.updated`, (msg) => {
            const payload = JSON.parse(msg.body);
            onEvent({ type: "chat.updated", payload });
        });

        stompClient.subscribe(`/topic/chats/${chatId}/message.sent`, (msg) => {
            const payload = JSON.parse(msg.body);
            onEvent({ type: "message.sent", payload });
        });

        stompClient.subscribe(`/topic/chats/${chatId}/message.read`, (msg) => {
            const payload = JSON.parse(msg.body);
            onEvent({ type: "message.read", payload });
        });

        stompClient.subscribe(`/topic/chats/${chatId}/typing.started`, (msg) => {
            const payload = JSON.parse(msg.body);
            onEvent({ type: "typing.started", payload });
        });

        stompClient.subscribe(`/topic/chats/${chatId}/typing.stopped`, (msg) => {
            const payload = JSON.parse(msg.body);
            onEvent({ type: "typing.stopped", payload });
        });

        stompClient.subscribe(`/topic/chats/${chatId}/user.online`, (msg) => {
            const payload = JSON.parse(msg.body);
            onEvent({ type: "user.online", payload });
        });

        stompClient.subscribe(`/topic/chats/${chatId}/user.offline`, (msg) => {
            const payload = JSON.parse(msg.body);
            onEvent({ type: "user.offline", payload });
        });
    }
    const typingStarted = (chatId: number): void => {
        stompClient.publish({
            destination: `/app/chats/${chatId}/typing.started`,
        });
    }
    const typingStopped = (chatId: number): void => {
        stompClient.publish({
            destination: `/app/chats/${chatId}/typing.stopped`,
        });
    }

    return {
        connect,
        disconnect,
        subscribeToChat,
        typingStarted,
        typingStopped
    };
}
