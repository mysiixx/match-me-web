import {type ChangeEvent, type SubmitEvent, useState} from "react";
import {login as loginRequest} from "../../api/auth.ts";

import {useAuth} from "../../features/auth/UseAuth.tsx";
import {useNavigate} from "react-router-dom";
import {getToken} from "../../features/auth/authStorage.ts";

//Kogu login leht on hetkel Test otstarbel.
//TODO: Luua Material UI komponentidest login / register leht

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [token, setToken] = useState(getToken);
    const auth = useAuth();
    const navigate = useNavigate();

    function handleEmailChange(e: ChangeEvent<HTMLInputElement>) {
        setEmail(e.target.value);
    }

    function handlePasswordChange(e: ChangeEvent<HTMLInputElement>) {
        setPassword(e.target.value);
    }

    async function handleLoginSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        try {
            // First authenticate against the backend and receive a JWT.
            const response = await loginRequest({email, password});
            setErrorMessage("");
            // Then hand the token to the auth layer so it can persist it
            // and update the app-wide authenticated state.
            auth.login(response.token);
            // Navigate only after the auth state has been updated.
            navigate("/profile");
        } catch (error) {
            if (error instanceof Error) {
                setErrorMessage(error.message);
            } else {
                setErrorMessage("Unknown Error")
            }
        }
    }

    function handleLogout() {
        auth.logout();
        setToken(getToken());
    }

    return (
        <>
            <h1>Login Page</h1>
            <form onSubmit={handleLoginSubmit}>
                <label> email
                    <input
                        type="email"
                        value={email}
                        onChange={handleEmailChange}
                    />
                </label>
                <label> password
                    <input
                        type="password"
                        value={password}
                        onChange={handlePasswordChange}
                    />
                </label>
                <input type="submit" value="Login"/>
            </form>
            <button onClick={handleLogout}>Logout</button>
            <p> Saved token: {token}</p>
            <p>{errorMessage}</p>
        </>
    );
}

export default LoginPage;
