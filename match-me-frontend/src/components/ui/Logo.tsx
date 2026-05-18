import Box from "@mui/material/Box";
import {Typography} from "@mui/material";

function Logo() {
    return (
        <Box sx={{display: 'flex', flexDirection: 'row', columnGap: 2}}>
            <Box sx={{height: 'clamp(1rem, 2vw, 1.5rem)'}} component="img" src={'/logo.png'} alt="Logo"/>
            <Typography
                component="h1"
                variant="h3"
                sx={{width: '100%', fontSize: 'clamp(1rem, 2vw, 1.5rem)', color: 'DarkCyan'}}
            >
                Archetype Match
            </Typography>
        </Box>
    )
}

export default Logo;