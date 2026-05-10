import {Paper} from "@mui/material";
import MessageHeader from "./MessageHeader.tsx";
import MessageBody from "./MessageBody.tsx";
import MessageInput from "./MessageInput.tsx";
import type { ChatSummary } from "../../../features/chat/chatTypes.ts";
import {useCallback, useEffect, useRef, useState} from "react";
import type {Message} from "../../../features/chat/chatTypes.ts";
import {useRealtime} from "../../../features/realtime/useRealtime.ts";
import {useAuth} from "../../../features/auth/UseAuth.tsx";
import {markChatAsRead} from "../../../api/chats.ts";


interface MessageWindowProps {
    selectedChatId?: string,
    chat?: ChatSummary,
    onBack: () => void
}

function MessageWindow({onBack, chat, selectedChatId}: MessageWindowProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const { addEventListener } = useRealtime();
    const userId = useAuth().userSummary?.id;
    const token = useAuth().token;
    const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
    const pendingReadReceipts = useRef(new Map<number, string | null>());
    const markReadTimeouts = useRef<number[]>([]);

    const consumePendingReadAt = useCallback((messageId: number): string | null | undefined => {
        if (!pendingReadReceipts.current.has(messageId)) return undefined;

        const readAt = pendingReadReceipts.current.get(messageId);
        pendingReadReceipts.current.delete(messageId);
        return readAt;
    }, []);

    const clearMarkReadTimeouts = useCallback(() => {
        for (const timeoutId of markReadTimeouts.current) {
            window.clearTimeout(timeoutId);
        }
        markReadTimeouts.current = [];
    }, []);

    const markChatAsReadWithRetry = useCallback((chatId: number) => {
        void markChatAsRead(token, chatId);

        for (const delay of [150, 450, 1200]) {
            const timeoutId = window.setTimeout(() => {
                void markChatAsRead(token, chatId);
                markReadTimeouts.current = markReadTimeouts.current.filter(id => id !== timeoutId);
            }, delay);

            markReadTimeouts.current.push(timeoutId);
        }
    }, [token]);

    useEffect(() => {
        if (!selectedChatId) return;

        const chatId = Number(selectedChatId);
        clearMarkReadTimeouts();
        pendingReadReceipts.current.clear();
        setIsOtherUserTyping(false);
        markChatAsReadWithRetry(chatId);

        const removeEventListener = addEventListener((event) => {
            if (event.type === "message.read") {
                if (event.payload.chatId !== chatId) return;
                setMessages(prev => {
                    let matchedMessage = false;

                    const nextMessages = prev.map(message => {
                        if (message.id !== event.payload.messageId) return message;

                        matchedMessage = true;
                        return { ...message, readAt: event.payload.readAt };
                    });

                    if (!matchedMessage) {
                        pendingReadReceipts.current.set(event.payload.messageId, event.payload.readAt);
                    }

                    return nextMessages;
                });
            }
            if (event.type === "typing.started") {
                if (event.payload.chatId !== chatId) return;
                if (event.payload.userId === userId) return;
                setIsOtherUserTyping(true);
            }

            if (event.type === "typing.stopped") {
                if (event.payload.chatId !== chatId) return;
                if (event.payload.userId === userId) return;
                setIsOtherUserTyping(false);
            }

            if (event.type !== "message.sent") return;
            if (event.payload.chatId !== chatId) return;

            const incoming = event.payload.message;
            setMessages(prev => {
                if (incoming.senderId === userId) return prev;
                if (prev.some(message => message.id === incoming.id)) {
                    return prev;
                }
                markChatAsReadWithRetry(chatId);
                return [
                    ...prev,
                    {
                        id: incoming.id,
                        senderId: incoming.senderId,
                        content: incoming.content,
                        sentAt: incoming.sentAt,
                        readAt: incoming.readAt,
                    },
                ];
            });
        });

        return () => {
            removeEventListener();
            clearMarkReadTimeouts();
        };
    }, [selectedChatId, addEventListener, userId, clearMarkReadTimeouts, markChatAsReadWithRetry]);

    if (!selectedChatId) return null;

    return (
        <Paper
            sx={{
                flex: 1,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
                overflow: "hidden",
            }}
        >
            <MessageHeader onBack={onBack} chat={chat}></MessageHeader>
            <MessageBody
                selectedChatId={selectedChatId}
                messages={messages}
                setMessages={setMessages}
                isOtherUserTyping={isOtherUserTyping}
            ></MessageBody>
            <MessageInput
                selectedChatId={selectedChatId}
                setMessages={setMessages}
                consumePendingReadAt={consumePendingReadAt}
            ></MessageInput>
        </Paper>
    );
}

export default MessageWindow;
