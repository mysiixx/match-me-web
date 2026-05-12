import {BrowserRouter} from "react-router-dom";
import AppRouter from "./app/router/AppRouter.tsx";
import AuthProvider from "./features/auth/AuthProvider.tsx";
import {RealtimeProvider} from "./features/realtime/RealtimeProvider.tsx";
import {CssBaseline, ThemeProvider, createTheme} from '@mui/material';

const theme = createTheme({
    palette: {
        primary: {main: '#1976d2'},
    },
});

function App() {
    return (
        <AuthProvider>
            <RealtimeProvider>
                <ThemeProvider theme={theme}>
                    <CssBaseline/>
                    <BrowserRouter>
                        <AppRouter/>
                    </BrowserRouter>
                </ThemeProvider>
            </RealtimeProvider>
        </AuthProvider>
    );
}

export default App;