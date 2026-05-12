import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Button from "@mui/material/Button";
import ArrowBack from '@mui/icons-material/ArrowBack';
import type { ChatSummary } from "../../../features/chat/chatTypes";
import { useRealtime } from "../../../features/realtime/useRealtime";
import UserAvatar from "../../../components/user/UserAvatar.tsx";

interface MessageHeaderProps {
    onBack: () => void,
    chat?: ChatSummary
}

function MessageHeader({ onBack, chat }: MessageHeaderProps) {
    const realtime = useRealtime();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
    const displayName = chat?.displayName;
    const isOnline = chat ? realtime.isUserOnline(chat.otherUserId) : false;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', columnGap: '20px', bgcolor: "primary.light", padding: 1 }}>
            {isMobile && (
                <Button onClick={() => onBack?.()}
                    sx={{ maxWidth: "32px", minWidth: "unset", marginRight: -2 }}><ArrowBack /></Button>
            )}
            <UserAvatar
                displayName={displayName}
                profilePictureUrl={chat?.profilePictureUrl}
                showPresence
                isOnline={isOnline}
            />
            <Typography>
                {displayName}
            </Typography>
        </Box>
    )
        ;
}

export default MessageHeader;
