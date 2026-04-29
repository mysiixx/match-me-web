import Badge from "@mui/material/Badge";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import {useTheme} from "@mui/material/styles";
import Button from "@mui/material/Button";
import ArrowBack from '@mui/icons-material/ArrowBack';

interface MessageHeaderProps {
    onChatSelect?: ((chatId: number | null) => void),
    selectedChatId?: number | null
}

function MessageHeader({onChatSelect, selectedChatId}: MessageHeaderProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("lg"));

    return (
        <Box sx={{display: 'flex', flexDirection: 'row', columnGap: '20px', bgcolor: "primary.light", padding: 1}}>
            {isMobile && (
                <Button onClick={() => onChatSelect?.(null)} sx={{maxWidth: "32px", minWidth: "unset", marginRight: -2}}><ArrowBack/></Button>
            )}
            <Badge
                overlap="circular"
                anchorOrigin={{vertical: 'bottom', horizontal: 'right'}}
                badgeContent=""
                color="error"
            >
                <Avatar sx={{width: 42, height: 42, border: 3, borderColor: "primary.main"}}
                        alt={'displayName'}
                        src={'profileImageUrl'}>{'initials'}</Avatar>
            </Badge>
            <Typography>
                {'displayName'}
                {selectedChatId}
            </Typography>
        </Box>
    )
        ;
}

export default MessageHeader;