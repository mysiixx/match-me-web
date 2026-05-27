import {Paper} from "@mui/material";
import MessageHeader from "./MessageHeader.tsx";
import MessageBody from "./MessageBody.tsx";
import MessageInput from "./MessageInput.tsx";
import type {ChatSummary} from "../../../features/chat/chatTypes.ts";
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
    const {addEventListener} = useRealtime();
    const userId = useAuth().userSummary?.id;
    const accessToken = useAuth().accessToken;
    const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
    const pendingReadReceipts = useRef(new Map<number, string | null>());

    const consumePendingReadAt = useCallback((messageId: number): string | null | undefined => {
        if (!pendingReadReceipts.current.has(messageId)) return undefined;

        const readAt = pendingReadReceipts.current.get(messageId);
        pendingReadReceipts.current.delete(messageId);
        return readAt;
    }, []);

    useEffect(() => {
        if (!selectedChatId) return;

        const chatId = Number(selectedChatId);
        pendingReadReceipts.current.clear();
        void markChatAsRead(accessToken, chatId);

        const removeEventListener = addEventListener((event) => {
            if (event.type === "message.read") {
                if (event.payload.chatId !== chatId) return;
                setMessages(prev => {
                    let matchedMessage = false;

                    const nextMessages = prev.map(message => {
                        if (message.id !== event.payload.messageId) return message;

                        matchedMessage = true;
                        return {...message, readAt: event.payload.readAt};
                    });

                    if (!matchedMessage) {
                        pendingReadReceipts.current.set(event.payload.messageId, event.payload.readAt);
                        return prev;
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

            if (event.type == "message.sent") {
                if (event.payload.chatId !== chatId) return;

                const incoming = event.payload.message;
                setMessages(prev => {
                    if (incoming.senderId === userId) return prev;
                    if (prev.some(message => message.id === incoming.id)) {
                        return prev;
                    }
                    void markChatAsRead(accessToken, chatId);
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
            }
        });

        return () => {
            removeEventListener();
        };
    }, [selectedChatId, addEventListener, userId, accessToken]);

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
