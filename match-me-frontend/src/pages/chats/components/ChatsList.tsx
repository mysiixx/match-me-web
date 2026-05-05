import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import ChatLabel from "./ChatLabel.tsx";
import {useParams} from "react-router-dom";
import type {ChatSummary} from "../../../features/chat/chatTypes.ts";

interface ChatsListProps {
    onChatSelect?: (chatId: string | undefined) => void,
    chatsList?: ChatSummary[]
}

function ChatsList({onChatSelect, chatsList}: ChatsListProps) {
    const selectedChatId = useParams().chatId;
    const sortedChatsList: ChatSummary[] = chatsList?.length > 0 ? [...chatsList] : [];

    sortedChatsList.sort((a, b) => {
        //sort chatsList so selected chat is first
        if (a.id.toString() === selectedChatId) return -1;
        if (b.id.toString() === selectedChatId) return 1;
        //sort chatsList unread first
        if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
        if (b.unreadCount > 0 && a.unreadCount === 0) return 1;
        //sort without messages chats to end
        const aHasMessage = Boolean(a.lastMessage?.trim());
        const bHasMessage = Boolean(b.lastMessage?.trim());
        if (aHasMessage && !bHasMessage) return -1;
        if (bHasMessage && !aHasMessage) return 1;
        if (!aHasMessage && !bHasMessage) return 0;
        //sort chatsList newest messages first
        const aLastMessageAt = new Date(a.lastMessageAt).getTime();
        const bLastMessageAt = new Date(b.lastMessageAt).getTime();
        return bLastMessageAt - aLastMessageAt;
    });

    const chats = sortedChatsList.map((chat) => {
        return (
            <ChatLabel key={`chat-summary-${chat.id}`} onChatSelect={onChatSelect} chat={chat}/>
        )
    });

    return (
        <Box
            sx={{
                flex: 1,
                display: "flex",
                minHeight: 0,
                flexDirection: "column",
                overflow: "hidden",
            }}
        >
            <Typography variant="h4" sx={{bgcolor: "primary.light", padding: 2}}>Chats</Typography>
            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: "auto",
                    display: "flex",
                    flexDirection: "column",
                    rowGap: 1,
                }}
            >
                {!chats || chats.length === 0 ? <Typography>
                    No chats to display
                </Typography> : chats}
            </Box>
        </Box>

    );
}

export default ChatsList;
