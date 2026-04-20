import {BrowserRouter} from "react-router-dom";
import AppRouter from "./app/router/AppRouter.tsx";
import AuthProvider from "./features/auth/AuthProvider.tsx";

function App() {

  return (
      <AuthProvider>
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
      </AuthProvider>
  )
}

export default App
