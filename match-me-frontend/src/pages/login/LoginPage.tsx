import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Logo from '../../components/ui/Logo';
import { AuthForm } from '../../features/auth/AuthForm';

function LoginPage() {
    return (
        <Box sx={{
            display: 'flex',
            width: '100vw',
            minHeight: '100vh',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundImage:
                'radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 97%), hsl(0, 0%, 100%))'
        }}>
            <Stack sx={{
                boxShadow:
                    'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
                padding: 4,
                borderRadius: '10px',
                width: "98%",
                maxWidth: "450px"
            }} spacing={2}>
                <Logo />
                <AuthForm initialMode="Sign In" redirectOnSuccess={true} />
            </Stack>
        </Box>
    );
}

export default LoginPage;