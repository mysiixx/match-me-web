import {type ChangeEvent, type SubmitEvent, useState} from "react";

import {useAuth} from "../../features/auth/UseAuth.tsx";
import {useNavigate} from "react-router-dom";
import {getToken} from "../../features/auth/authStorage.ts";
import {handleLoginSubmit, handleRegisterSubmit} from "../../features/auth/AuthActions.ts";
import ProfileMenu from "../../components/layout/ProfileMenu.tsx";
import TopNav from "../../components/layout/TopNav.tsx";
import AuthenticatedLayout from "../../components/layout/AuthenticatedLayout.tsx";

//Kogu login leht on hetkel Test otstarbel.
//TODO: Luua Material UI komponentidest login / register leht

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loginErrorMessage, setLoginErrorMessage] = useState("");
    const [registerErrorMessage, setRegisterErrorMessage] = useState("");
    const [token, setToken] = useState(getToken());
    const auth = useAuth();
    const navigate = useNavigate();
    const [regime, setRegime] = useState("Login"); // Register

    const [regimeChoicePre, setRegimeChoicePre] = useState("Don't have an account?"); //Already have an account?
    const [regimeChoice, setRegimeChoice] = useState("Create one"); //Log in

    function handleEmailChange(e: ChangeEvent<HTMLInputElement>) {
        setEmail(e.target.value);
    }

    function handlePasswordChange(e: ChangeEvent<HTMLInputElement>) {
        setPassword(e.target.value);
    }

    function handleRegimeChoice() {
        if (regime === "Login") {
            setRegime("Register");
            setRegimeChoicePre("Already have an account?")
            setRegimeChoice("Log in")
        } else {
            setRegime("Login");
            setRegimeChoicePre("Don't have an account?")
            setRegimeChoice("Create one")
        }

    }

    async function handleFormSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoginErrorMessage("");
        setRegisterErrorMessage("");
        if (regime === "Login") {
            try {
                  await handleLoginSubmit(auth, navigate, {email, password});
            } catch (error) {
                if (error instanceof Error) {
                    setLoginErrorMessage(error.message);
                } else {
                    setLoginErrorMessage("Unknown Error")
                }
            }
        } else {
            try {
                await handleRegisterSubmit(auth, navigate, {email, password});
            } catch (error) {
                if (error instanceof Error) {
                    setRegisterErrorMessage(error.message);
                } else {
                    setRegisterErrorMessage("Unknown Error")
                }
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
            <div>{regimeChoicePre}
                <button onClick={handleRegimeChoice}>{regimeChoice}</button>
            </div>
            <h3>{regime}</h3>
            <form onSubmit={handleFormSubmit}>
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
                <input type="submit" value={regime}/>
            </form>
            <button onClick={handleLogout}>Logout</button>
            <p> Saved token: {token}</p>
            <p>{loginErrorMessage}</p>
            <p>{registerErrorMessage}</p>
        </>
    );
}

export default LoginPage;
