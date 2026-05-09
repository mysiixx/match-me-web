import Badge from "@mui/material/Badge";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Button from "@mui/material/Button";
import ArrowBack from '@mui/icons-material/ArrowBack';
import type { ChatSummary } from "../../../features/chat/chatTypes";
import useProtectedImage from "../../../hooks/useProtectedImage";
import { deriveInitials } from "../../../utils/deriveInitials";
import { useRealtime } from "../../../features/realtime/useRealtime";

interface MessageHeaderProps {
    onBack: () => void,
    chat?: ChatSummary
}

function MessageHeader({ onBack, chat }: MessageHeaderProps) {
    const realtime = useRealtime();
    const profileImageUrl = useProtectedImage(chat?.profilePictureUrl);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
    let initials = "";
    const displayName = chat?.displayName;
    if (typeof displayName === "string") {
        initials = deriveInitials(displayName);
    }
    const badgeColor: "success" | "warning" = chat && realtime.isUserOnline(chat.otherUserId)
        ? "success"
        : "warning";

    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', columnGap: '20px', bgcolor: "primary.light", padding: 1 }}>
            {isMobile && (
                <Button onClick={() => onBack?.()}
                    sx={{ maxWidth: "32px", minWidth: "unset", marginRight: -2 }}><ArrowBack /></Button>
            )}
            <Badge
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                badgeContent=""
                color={badgeColor}
            >
                <Avatar sx={{ width: 42, height: 42, border: 3, borderColor: "primary.main" }}
                    alt={displayName}
                    src={profileImageUrl}>{initials}</Avatar>
            </Badge>
            <Typography>
                {displayName}
            </Typography>
        </Box>
    )
        ;
}

export default MessageHeader;