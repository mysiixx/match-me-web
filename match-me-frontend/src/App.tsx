import {BrowserRouter} from "react-router-dom";
import AppRouter from "./app/router/AppRouter.tsx";
import AuthProvider from "./features/auth/AuthProvider.tsx";
import {RealtimeProvider} from "./features/realtime/RealtimeProvider.tsx";

function App() {
    return (
        <AuthProvider>
            <RealtimeProvider>
                <BrowserRouter>
                    <AppRouter/>
                </BrowserRouter>
            </RealtimeProvider>
        </AuthProvider>
    )
}

export default App
