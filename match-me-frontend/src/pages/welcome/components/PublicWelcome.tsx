import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import Logo from '../../../components/ui/Logo';


/**
 * TODO
 * - Add How it works section
 * - Add functionality to buttons
 * - Add auth modal
 * - Better styling?
 */

function PublicWelcome() {
    return (
        <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh", alignItems: "center", justifyContent: "center" }}>
            <Box sx={{ borderBottom: "1px solid lightgray", display: "flex", width: "100vw", alignItems: "center", justifyContent: "space-between", p: 1.5 }}>
                <Logo />

                <Stack direction="row" spacing={1}>
                    <Button variant="outlined">Sign in</Button>
                    <Button variant="outlined">Create account</Button>
                </Stack>
            </Box>

            <Box sx={{ textAlign: "center", display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", maxWidth: "400px"}}>
                <Typography variant="h4" gutterBottom>
                    Find people who align with your archetype
                </Typography>
                <Typography sx={{ maxWidth: 400, mx: "auto", mb: 4 }}>
                    Archetype Match lets you find people close to you based on archetype compatibility
                </Typography>

                <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", flexWrap: "wrap" }}>
                    <Button variant="outlined">Sign in</Button>
                    <Button variant="outlined">Create account</Button>
                </Box>
            </Box>
        </Box>
    );
}

export default PublicWelcome;