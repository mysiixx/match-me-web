import {styled} from '@mui/material/styles';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import {deriveInitials} from "../../../utils/deriveInitials.ts";
import useProtectedImage from "../../../hooks/useProtectedImage.ts";
import {useParams} from "react-router-dom";
import type {ChatSummary} from "../../../features/chat/chatTypes.ts";
import {useRealtime} from "../../../features/realtime/useRealtime.ts";
import Button from "@mui/material/Button";
import {useAuth} from "../../../features/auth/UseAuth.tsx";

const Item = styled(Paper)(({theme, selected}) => ({
    cursor: "pointer",
    backgroundColor: '#fff',
    '&:hover': {
        backgroundColor: "#f5f5f5",
    },
    '&:active': {
        backgroundColor: "#ebf5ff",
    },
    ...selected && {
        backgroundColor: "#ebf5ff",
        '&:hover': {
            backgroundColor: "#ebf5ff",
        },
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
    onChatSelect?: (chatId: string | undefined) => void,
    chat?: ChatSummary
}

function ChatLabel({onChatSelect, chat}: ChatLabelProps) {
    const realtime = useRealtime();
    const profileImageUrl = useProtectedImage(chat?.profilePictureUrl);
    const me = useAuth().userSummary;
    let initials = "";

    const displayName = chat?.displayName;
    if (typeof displayName === "string") {
        initials = deriveInitials(displayName);
    }
    let badgeColor = "warning";
    if (chat) {
        badgeColor  = realtime.isUserOnline(chat.otherUserId) ? "success" : "warning";
    }
    function setOnline(){
        if (chat) realtime.setUserPresence(chat.otherUserId, true);
    }

    return (
        <Stack>
            <Item selected={useParams().chatId == chat?.id ? true : false}
                  onClick={() => onChatSelect?.(chat?.id.toString())}>
                <Grid container spacing={2}>
                    <Grid size={2}>
                        <Badge
                            overlap="circular"
                            anchorOrigin={{vertical: 'bottom', horizontal: 'right'}}
                            badgeContent=""
                            color={badgeColor}
                        >
                            <Avatar sx={{width: 42, height: 42, border: 3, borderColor: "primary.main"}}
                                    alt={chat?.displayName}
                                    src={profileImageUrl}>{initials}</Avatar>
                        </Badge>
                        <Button onClick={setOnline}>SetOnline</Button>
                    </Grid>
                    <Grid size={10}>
                        <Typography variant='h6'>{chat?.displayName}</Typography>
                        <Typography variant='body2'>{chat?.lastMessageSenderId === me.id? "You: " : ""}{chat?.lastMessage==="" ? "No messages yet." : chat?.lastMessage}</Typography>
                    </Grid>
                </Grid>
            </Item>
        </Stack>
    );
}

export default ChatLabel;