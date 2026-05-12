import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type {Message} from "../../../features/chat/chatTypes";
import {useAuth} from "../../../features/auth/UseAuth";
import {useState} from "react";

interface MessageBubbleProps {
    message: Message
}


function formatMessageSentAt(sentAt: string): string {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(sentAt));
}

function MessageBubble({message}: MessageBubbleProps) {

    const userId = useAuth().userSummary?.id;
    const isMine = message.senderId === userId;
    const [showTimestamp, setShowTimestamp] = useState(false);
    const timestamp = formatMessageSentAt(message.sentAt);
    const showSent = isMine && message.readAt == null;

    return (
        <Box sx={{mx: 2, display: "flex", justifyContent: message.senderId === userId ? "flex-end" : "flex-start"}}>
            <Box sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: message.senderId === userId ? "end" : "start"
            }}>
                <Typography
                    variant="caption"
                    sx={{
                        minHeight: "18px",
                        lineHeight: "18px",
                        textAlign: message.senderId === userId ? "end" : "start",
                    }}>
                    {showTimestamp ? timestamp : ""}
                </Typography>
                <Paper
                    onClick={() => setShowTimestamp(prev => !prev)}
                    sx={{padding: 2, borderRadius: 3, cursor: "pointer"}}
                >
                    <Typography>{message.content}</Typography>
                </Paper>
                <Typography
                    variant="caption"
                    sx={{
                        minHeight: "18px",
                        lineHeight: "18px",
                        textAlign: message.senderId === userId ? "end" : "start",
                        opacity: 0,
                        animation: showSent
                            ? "sentFadeIn 120ms ease 500ms forwards"
                            : "none",
                        "@keyframes sentFadeIn": {
                            from: {opacity: 0},
                            to: {opacity: 1},
                        },
                    }}
                >
                    {showSent ? "Sent" : ""}
                </Typography>
            </Box>
        </Box>
    );
}

export default MessageBubble;
