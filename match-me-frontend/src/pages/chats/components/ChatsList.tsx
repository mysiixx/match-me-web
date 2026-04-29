import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import ChatLabel from "./ChatLabel.tsx";

interface ChatsListProps {
    onChatSelect?: (chatId: string | undefined) => void
}

function ChatsList({onChatSelect}: ChatsListProps) {

    return (
        <Box sx={{
            flex: 1,
            display: "flex",
            minHeight: 0,
            flexDirection: "column",
            rowGap: 1,
            height: "100%",
            overflowY: "scroll"
        }}>
            <Typography variant="h4" sx={{bgcolor: "primary.light", padding: 2}}>Chats</Typography>
            <ChatLabel onChatSelect={onChatSelect} />
        </Box>

    );
}

export default ChatsList;