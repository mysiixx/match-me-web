import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import SendIcon from '@mui/icons-material/Send';
import {useState, type ChangeEvent, type MouseEvent, type SubmitEvent, useRef} from "react";
import {sendMessage} from "../../../api/chats";
import {useAuth} from "../../../features/auth/UseAuth";
import type {Message} from "../../../features/chat/chatTypes.ts";
import {useRealtime} from "../../../features/realtime/useRealtime.ts";

interface MessageInputProps {
    selectedChatId: string,
    setMessages: (value: (((prevState: Message[]) => Message[]) | Message[])) => void,
    consumePendingReadAt: (messageId: number) => (string | null | undefined)
}

function MessageInput({selectedChatId, setMessages, consumePendingReadAt}: MessageInputProps) {
    const [message, setMessage] = useState("");
    const accessToken = useAuth().accessToken;
    const userId = useAuth().userSummary?.id;
    const {typingStarted, typingStopped} = useRealtime();
    const isTypingRef = useRef(false);
    const typingStoppedTimeoutRef = useRef<number | null>(null);
    const chatId = Number(selectedChatId);

    function getTemporaryId (){
        return -Date.now();
    }

    async function handleSubmit(event: SubmitEvent | MouseEvent) {
        event.preventDefault();
        stopTyping();

        const content = message.trim();
        if (!content || !userId) return;

        const temporaryId = getTemporaryId();

        const optimisticMessage: Message = {
            id: temporaryId,
            senderId: userId,
            content,
            sentAt: new Date().toISOString(),
            readAt: null,
        };

        setMessages(prev => [...prev, optimisticMessage]);
        setMessage("");


        try {
            const savedMessage = await sendMessage(accessToken, selectedChatId, content);
            if (!savedMessage) return;

            setMessages(prev =>
                prev.map(existing => {
                    if (existing.id !== temporaryId) return existing;
                    const pendingReadAt = consumePendingReadAt(savedMessage.id);

                    return {
                        id: savedMessage.id,
                        senderId: savedMessage.senderId,
                        content: savedMessage.content,
                        sentAt: savedMessage.sentAt,
                        readAt: pendingReadAt !== undefined ? pendingReadAt : savedMessage.readAt,
                    };
                })
            );
        } catch {
            setMessages(prev => prev.filter(existing => existing.id !== temporaryId));
        }
    }

    const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
        const nextValue = event.target.value;
        setMessage(nextValue);

        if (!nextValue.trim()) {
            stopTyping();
            return;
        }

        if (!isTypingRef.current) {
            typingStarted(chatId);
            isTypingRef.current = true;
        }

        if (typingStoppedTimeoutRef.current) {
            window.clearTimeout(typingStoppedTimeoutRef.current);
        }

        typingStoppedTimeoutRef.current = window.setTimeout(() => {
            stopTyping();
        }, 1200);
    }

    function stopTyping() {
        if (typingStoppedTimeoutRef.current) {
            window.clearTimeout(typingStoppedTimeoutRef.current);
            typingStoppedTimeoutRef.current = null;
        }

        if (!isTypingRef.current) return;

        typingStopped(chatId);
        isTypingRef.current = false;
    }

    return (
        <Box
            component="form"
            sx={{
                '& > :not(style)': {m: 1, width: '100%'},
                display: "flex",
                marginTop: "auto",
                flexShrink: 0,
            }}
            noValidate
            autoComplete="off"
            onSubmit={handleSubmit}
        >
            <TextField id="message-input"
                       label=""
                       variant="filled"
                       value={message}
                       onChange={handleInput}
                       onBlur={stopTyping}
            />
            <Button onClick={handleSubmit}
                    sx={{maxWidth: "40px"}}
                    variant="outlined"
            >
                <SendIcon/>

            </Button>
        </Box>
    );
}

export default MessageInput;
