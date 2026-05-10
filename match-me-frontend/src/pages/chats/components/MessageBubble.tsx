import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { Message } from "../../../features/chat/chatTypes";
import { useAuth } from "../../../features/auth/UseAuth";
import {useEffect, useState} from "react";

interface MessageBubbleProps {
    message: Message
}

const SENT_INDICATOR_DELAY_MS = 500;

function MessageBubble({message}: MessageBubbleProps) {
    const userId = useAuth().userSummary?.id;
    const isMine = message.senderId === userId;
    const [canShowSent, setCanShowSent] = useState(false);

    useEffect(() => {
        if (!isMine || message.readAt != null) {
            setCanShowSent(false);
            return;
        }

        const messageAgeMs = Date.now() - new Date(message.sentAt).getTime();
        const remainingDelayMs = Math.max(0, SENT_INDICATOR_DELAY_MS - messageAgeMs);

        if (remainingDelayMs === 0) {
            setCanShowSent(true);
            return;
        }

        setCanShowSent(false);
        const timeoutId = window.setTimeout(() => {
            setCanShowSent(true);
        }, remainingDelayMs);

        return () => window.clearTimeout(timeoutId);
    }, [isMine, message.id, message.readAt, message.sentAt]);

    return (
        <Box sx={{ mx: 2, display: "flex", justifyContent: message.senderId === userId? "flex-end": "flex-start"}}>
            <Box sx={{display: "flex", flexDirection: "column" }}>
                <Paper sx={{padding: 2, borderRadius: 3}}>
                    <Typography>{message.content}</Typography>
                </Paper>
                <Typography
                    variant="caption"
                    sx={{
                        minHeight: "18px",
                        lineHeight: "18px",
                        textAlign: message.senderId === userId ? "end" : "start",
                        opacity: message.readAt == null && isMine && canShowSent ? 1 : 0,
                        transition: "opacity 120ms ease",
                    }}
                >
                    Sent
                </Typography>
            </Box>
        </Box>
    );
}

export default MessageBubble;
