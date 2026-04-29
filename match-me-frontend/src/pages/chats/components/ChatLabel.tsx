import {styled} from '@mui/material/styles';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

const Item = styled(Paper)(({theme}) => ({
    cursor: "pointer",
    backgroundColor: '#fff',
    '&:hover': {
        backgroundColor: "#f5f5f5",
    },
    '&:active': {
        backgroundColor: "#ebf5ff",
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
    onChatSelect?: (chatId: string | undefined) => void
}

function ChatLabel({onChatSelect}: ChatLabelProps) {
    return (
        <Stack>
            <Item onClick={() => onChatSelect?.("1")}>
                <Grid container spacing={2} >
                    <Grid size={2}>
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
                    </Grid>
                    <Grid size={10}>
                        <Typography variant='h6'>{'User Name'}</Typography>
                        <Typography variant='body2'>{'Message excerpt'}</Typography>
                    </Grid>
                </Grid>
            </Item>
        </Stack>

    );
}

export default ChatLabel;