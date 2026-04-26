import Grid from "@mui/material/Grid";
import Badge from "@mui/material/Badge";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

function MessageHeader() {
    return (
        <Box sx={{display:'flex', flexDirection: 'row', columnGap: '20px' }} >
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
            </Typography>

        </Box>
    )
        ;
}

export default MessageHeader;