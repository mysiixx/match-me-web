import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import ChatLabel from "./ChatLabel.tsx";

interface ChatsListProps {
    onChatSelect?: (chatId: string | undefined) => void
}

function ChatsList({onChatSelect}: ChatsListProps) {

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
                <ChatLabel onChatSelect={onChatSelect}/>
            </Box>
        </Box>

    );
}

export default ChatsList;
