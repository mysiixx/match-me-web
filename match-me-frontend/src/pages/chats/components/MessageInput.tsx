import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import SendIcon from '@mui/icons-material/Send';
import {useState, type MouseEvent, type SubmitEvent} from "react";
import {sendMessage} from "../../../api/chats";
import {useAuth} from "../../../features/auth/UseAuth";
import type {Message} from "../../../features/chat/chatTypes.ts";

interface MessageInputProps {
    selectedChatId: string,
    setMessages: (value: (((prevState: Message[]) => Message[]) | Message[])) => void
}

function MessageInput({selectedChatId, setMessages}: MessageInputProps) {
    const [message, setMessage] = useState("");
    const token = useAuth().token;
    const userId = useAuth().userSummary?.id;


    async function handleSubmit(event: SubmitEvent | MouseEvent) {
        event.preventDefault();

        const content = message.trim();
        if (!content || !userId) return;

        const temporaryId = -Date.now();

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
            const savedMessage = await sendMessage(token, selectedChatId, content);
            if (!savedMessage) return;

            setMessages(prev =>
                prev.map(existing =>
                    existing.id === temporaryId
                        ? {
                            id: savedMessage.id,
                            senderId: savedMessage.senderId,
                            content: savedMessage.content,
                            sentAt: savedMessage.sentAt,
                            readAt: savedMessage.readAt,
                        }
                        : existing
                )
            );
        } catch {
            setMessages(prev => prev.filter(existing => existing.id !== temporaryId));
        }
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
                       onChange={(event) => setMessage(event.target.value)}/>
            <Button onClick={handleSubmit} sx={{maxWidth: "40px"}} variant="outlined">
                <SendIcon/>

            </Button>
        </Box>
    );
}

export default MessageInput;
