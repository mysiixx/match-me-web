import MessageBubble from "./MessageBubble.tsx";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import {useCallback, useEffect, useRef, useState, type UIEvent} from "react";
import {useAuth} from "../../../features/auth/UseAuth.tsx";
import {getMessages} from "../../../api/chats.ts";
import type {Message, Messages} from "../../../features/chat/chatTypes.ts";
import TypingIndicator from "./TypingIndicator.tsx";

interface MessageBodyProps {
    selectedChatId: string,
    messages: Message[],
    setMessages: (value: (((prevState: Message[]) => Message[]) | Message[])) => void,
    isOtherUserTyping: boolean
}

const MESSAGES_PAGE_SIZE = 20;
const LOAD_OLDER_THRESHOLD_PX = 80;

function MessageBody({selectedChatId, messages, setMessages, isOtherUserTyping}: MessageBodyProps) {
    const accessToken = useAuth().accessToken;
    const userId = useAuth().userSummary?.id;
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const isNearBottomRef = useRef(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [hasMoreMessages, setHasMoreMessages] = useState(false);
    const [isLoadingOlderMessages, setIsLoadingOlderMessages] = useState(false);
    const pendingPrependScrollRef = useRef<{ scrollHeight: number; scrollTop: number } | null>(null);

    useEffect(() => {
        let isActive = true;

        async function loadMessages() {
            const newMessages: Messages | undefined = await getMessages(
                accessToken,
                Number(selectedChatId),
                0,
                MESSAGES_PAGE_SIZE
            );

            if (!isActive || newMessages == undefined) return;

            setMessages(newMessages.messages);
            setCurrentPage(newMessages.page);
            setHasMoreMessages(newMessages.hasMore);
        }

        void loadMessages();

        return () => {
            isActive = false;
        };
    }, [selectedChatId, setMessages, accessToken]);

    const loadOlderMessages = useCallback(async () => {
        const container = messagesContainerRef.current;
        if (!container || isLoadingOlderMessages || !hasMoreMessages) return;

        pendingPrependScrollRef.current = {
            scrollHeight: container.scrollHeight,
            scrollTop: container.scrollTop,
        };
        setIsLoadingOlderMessages(true);

        const olderMessages = await getMessages(accessToken, Number(selectedChatId), currentPage + 1, MESSAGES_PAGE_SIZE);
        if (!olderMessages) {
            setIsLoadingOlderMessages(false);
            pendingPrependScrollRef.current = null;
            return;
        }

        setMessages(prev => {
            const existingIds = new Set(prev.map(message => message.id));
            const newOlderMessages = olderMessages.messages.filter(message => !existingIds.has(message.id));
            return [...newOlderMessages, ...prev];
        });
        setCurrentPage(olderMessages.page);
        setHasMoreMessages(olderMessages.hasMore);
        setIsLoadingOlderMessages(false);
    }, [
        currentPage,
        hasMoreMessages,
        isLoadingOlderMessages,
        selectedChatId,
        setMessages,
        accessToken
    ]);

    useEffect(() => {
        if (!messages) return;
        const container = messagesContainerRef.current;
        const lastMessage = messages[messages.length - 1];
        const lastMessageIsMine = lastMessage?.senderId === userId;

        if (container) {
            const pendingPrependScroll = pendingPrependScrollRef.current;
            if (pendingPrependScroll) {
                container.scrollTop =
                    container.scrollHeight - pendingPrependScroll.scrollHeight + pendingPrependScroll.scrollTop;
                pendingPrependScrollRef.current = null;
                return;
            }

            if (isNearBottomRef.current || lastMessageIsMine) {
                container.scrollTop = container.scrollHeight;
            }
        }
    }, [messages, userId, isOtherUserTyping]);

    function handleScroll(event: UIEvent<HTMLDivElement>) {
        const element = event.currentTarget;
        const distanceFromBottom =
            element.scrollHeight - element.scrollTop - element.clientHeight;
        isNearBottomRef.current = distanceFromBottom < 80;

        if (element.scrollTop < LOAD_OLDER_THRESHOLD_PX) {
            void loadOlderMessages();
        }
    }


    return (
        <Box ref={messagesContainerRef}
             onScroll={handleScroll}
             sx={{
                 my: 2,
                 flex: 1,
                 minHeight: 0,
                 overflowY: "auto",
                 overflowX: "hidden",
             }}
        >
            {isLoadingOlderMessages && (
                <Typography variant="caption" sx={{display: "block", textAlign: "center", py: 1}}>
                    Loading older messages...
                </Typography>
            )}
            {messages.map((message) => (
                <MessageBubble key={message.id} message={message}/>
            ))}
            {isOtherUserTyping && <TypingIndicator/>}
        </Box>

    );
}

export default MessageBody;
