import {styled} from '@mui/material/styles';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import MailIcon from '@mui/icons-material/Mail';
import {useParams} from "react-router-dom";
import type {ChatSummary} from "../../../features/chat/chatTypes.ts";
import {useRealtime} from "../../../features/realtime/useRealtime.ts";
import {useAuth} from "../../../features/auth/UseAuth.tsx";
import UserAvatar from "../../../components/user/UserAvatar.tsx";
import type { PaperProps } from "@mui/material/Paper";

type ItemProps = PaperProps & {
    selected: boolean;
};

const Item = styled(Paper, {
    shouldForwardProp: (prop) => prop !== "selected",
})<ItemProps>(({ theme, selected }) => ({
    cursor: "pointer",
    backgroundColor: selected ? "#ebf5ff" : '#fff',
    '&:hover': {
        backgroundColor: "#f5f5f5",
    },
    '&:active': {
        backgroundColor: selected ? "#ebf5ff" : "#ebf5ff",
    },
    ...theme.typography.body2,
    padding: theme.spacing(1),
    textAlign: 'justify',
    color: (theme.vars ?? theme).palette.text.secondary,
    flexGrow: 1,
    ...theme.applyStyles('dark', {
        backgroundColor: '#1A2027',
    })
}));

interface ChatLabelProps {
    onChatSelect: (chatId: string) => void,
    chat: ChatSummary
}

function ChatLabel({onChatSelect, chat}: ChatLabelProps) {
    const me = useAuth().userSummary;
    const chatId = chat.id.toString();
    const hasLastMessage = Boolean(chat.lastMessage.trim());
    const lastMessagePrefix =
        hasLastMessage && me && chat.lastMessageSenderId === me.id ? "You: " : "";
    const lastMessageText = hasLastMessage
        ? chat.lastMessage
        : "No messages yet.";
    const isOnline = useRealtime().isUserOnline(chat.otherUserId);
    const hasUnread = chat.unreadCount > 0;

    const displayName = chat.displayName;

    const messageDecoration: "600" | "unset" = chat && hasUnread
        ? "600"
        : "unset";

    return (
        <Stack>
            <Item selected={useParams().chatId == chatId}
                  onClick={() => {
                      if (!chatId) return;
                      onChatSelect?.(chatId);
                  }}>
                <Grid container spacing={2}>
                    <Grid size={2}>
                        <UserAvatar
                            size={48}
                            displayName={displayName}
                            profilePictureUrl={chat.profilePictureUrl}
                            showPresence
                            isOnline={isOnline}
                        />
                    </Grid>
                    <Grid size={10} sx={{minWidth: 0}}>
                        <Typography variant='h6' noWrap>{chat.displayName}</Typography>
                        <Typography variant='body2'
                                    noWrap
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        columnGap: 0.5,
                                    }}
                        >
                            <Typography component="span" variant="body2" noWrap sx={{minWidth: 0, fontWeight: messageDecoration}}>
                                {lastMessagePrefix}{lastMessageText}
                            </Typography>
                            {hasUnread && (
                                <MailIcon color="primary" sx={{fontSize: 16, flexShrink: 0, ml: "auto"}}/>
                            )}
                        </Typography>
                    </Grid>
                </Grid>
            </Item>
        </Stack>
    );
}

export default ChatLabel;
