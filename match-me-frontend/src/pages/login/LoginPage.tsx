import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Logo from "./components/Logo.tsx";
import {type SubmitEvent, useState} from "react";
import {Alert, Checkbox, FormControl, FormControlLabel, FormLabel, TextField} from "@mui/material";
import Button from "@mui/material/Button";
import {handleLoginSubmit, handleRegisterSubmit} from "../../features/auth/AuthActions.ts";
import {useAuth} from "../../features/auth/UseAuth.tsx";
import {useNavigate} from "react-router-dom";
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';


function LoginPage() {
    const [regime, setRegime] = useState("Sign In");
    const [emailError, setEmailError] = useState(false);
    const [emailErrorMessage, setEmailErrorMessage] = useState('');
    const [passwordError, setPasswordError] = useState(false);
    const [passwordErrorMessage, setPasswordErrorMessage] = useState('');
    const [apiError, setApiError] = useState(false);
    const [apiErrorMessage, setApiErrorMessage] = useState('');

    const auth = useAuth();
    const navigate = useNavigate();

    const validateInputs = () => {
        const email = document.getElementById('email') as HTMLInputElement;
        const password = document.getElementById('password') as HTMLInputElement;

        let isValid = true;

        if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
            setEmailError(true);
            setEmailErrorMessage('Please enter a valid email address.');
            isValid = false;
        } else {
            setEmailError(false);
            setEmailErrorMessage('');
        }

        if (!password.value || password.value.length < 6) {
            setPasswordError(true);
            setPasswordErrorMessage('Password must be at least 6 characters long.');
            isValid = false;
        } else {
            setPasswordError(false);
            setPasswordErrorMessage('');
        }

        return isValid;
    };
    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        if (emailError || passwordError) {
            event.preventDefault();
            return;
        }
        event.preventDefault();
        setApiError(false);
        setApiErrorMessage('');

        const data = new FormData(event.currentTarget);
        const email = data.get('email')?.toString();
        const password = data.get('password')?.toString();
        const remember = data.get('remember') !== null;

        if (regime === "Sign In" && email && password) {
            try {
                await handleLoginSubmit(remember, auth, navigate, {email, password});
            } catch (error) {
                if (error instanceof Error) {
                    setApiError(true);
                    setApiErrorMessage(error.message);
                } else {
                    setApiError(true);
                    setApiErrorMessage("Error when submitting form");
                }
            }
        } if (regime === "Register" && email && password) {
            try {
                await handleRegisterSubmit(remember, auth, navigate, {email, password});
            } catch (error) {
                if (error instanceof Error) {
                    setApiError(true);
                    setApiErrorMessage(error.message);
                } else {
                    setApiError(true);
                    setApiErrorMessage("Error when submitting form");
                }
            }
        }
    };

    function handleToggle () {
        if (regime === "Sign In") setRegime( "Register");
        else setRegime("Sign In");
    }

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
                <Logo></Logo>
                <h1>{regime}</h1>
                <Box
                    component="form"
                    onSubmit={handleSubmit}
                    noValidate
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        width: '100%',
                        gap: 2,
                    }}
                >
                    <FormControl>
                        <FormLabel htmlFor="email">Email</FormLabel>
                        <TextField
                            error={emailError}
                            helperText={emailErrorMessage}
                            id="email"
                            type="email"
                            name="email"
                            placeholder="your@email.com"
                            autoComplete="email"
                            autoFocus
                            required
                            fullWidth
                            variant="outlined"
                            color={emailError ? "error" : "primary"}
                        />
                    </FormControl>
                    <FormControl>
                        <FormLabel htmlFor="password">Password</FormLabel>
                        <TextField
                            error={passwordError}
                            helperText={passwordErrorMessage}
                            name="password"
                            placeholder="••••••"
                            type="password"
                            id="password"
                            autoComplete="current-password"
                            autoFocus
                            required
                            fullWidth
                            variant="outlined"
                            color={passwordError ? 'error' : 'primary'}
                        />
                    </FormControl>
                    <FormControlLabel
                        control={<Checkbox name="remember" color="primary"/>}
                        label="Remember me"
                    />
                    <Alert severity="error" sx={{ display: apiError ? 'flex' : 'none'}}>{apiErrorMessage}</Alert>
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        onClick={validateInputs}
                    >
                        {regime}
                    </Button>
                    <Typography sx={{ textAlign: 'center' }}>
                        {regime=="Sign In" ? "Don't" : "Already"} have an account?{' '}
                        <Link
                            component="button"
                            type="button"
                            onClick={handleToggle}
                            variant="body2"
                            sx={{ alignSelf: 'center' }}
                        >
                            {regime==="Sign In" ? "Register" : "Sign In"}
                        </Link>
                    </Typography>
                </Box>
            </Stack>
        </Box>
    );
}

export default LoginPage;