import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import AppRouter from './app/router/AppRouter';
import AuthProvider from './features/auth/AuthProvider';

const theme = createTheme({
    palette: {
        primary: { main: '#1976d2' },
    },
});

function App() {
    return (
        <BrowserRouter>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <AuthProvider>
                    <AppRouter />
                </AuthProvider>
            </ThemeProvider>
        </BrowserRouter>
    );
}

export default App;