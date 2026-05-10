import MessageBubble from "./MessageBubble.tsx";
import Box from "@mui/material/Box";
import {useEffect, useRef} from "react";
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

function MessageBody({selectedChatId, messages, setMessages, isOtherUserTyping}: MessageBodyProps) {
    const token = useAuth().token;
    const userId = useAuth().userSummary?.id;
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const isNearBottomRef = useRef(true);

    useEffect(() => {
        let isActive = true;

        async function loadMessages() {
            const newMessages: Messages | undefined = await getMessages(token, Number(selectedChatId), 0, 20);
            if (isActive && newMessages != undefined) {
                setMessages(newMessages.messages);
            }
        }

        void loadMessages();

        return () => {
            isActive = false;
        };
    }, [selectedChatId, setMessages, token]);


    useEffect(() => {
        if (!messages) return;
        const container = messagesContainerRef.current;
        const lastMessage = messages[messages.length - 1];
        const lastMessageIsMine = lastMessage?.senderId === userId;

        if (container) {
            if (isNearBottomRef.current || lastMessageIsMine) {
                container.scrollTop = container.scrollHeight;
            }
        }
    }, [messages, userId, isOtherUserTyping]);

    function handleScroll(event: React.UIEvent<HTMLDivElement>) {
        const element = event.currentTarget;
        const distanceFromBottom =
            element.scrollHeight - element.scrollTop - element.clientHeight;
        isNearBottomRef.current = distanceFromBottom < 80;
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
            {messages.map((message) => (
                <MessageBubble key={message.id} message={message}/>
            ))}
            {isOtherUserTyping && <TypingIndicator />}
        </Box>

    );
}

export default MessageBody;
