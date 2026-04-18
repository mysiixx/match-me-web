import {type ChangeEvent, type SubmitEvent, useState} from "react";
import {login} from "../../api/auth.ts";

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [ token, setToken]= useState("");

    function handleEmailChange (e: ChangeEvent<HTMLInputElement> ) {
        setEmail(e.target.value);
    }
    function handlePasswordChange (e: ChangeEvent<HTMLInputElement> ) {
        setPassword(e.target.value);
    }
    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        try {
            const response = await login({email, password});
            setToken(response.token);
        } catch (error) {
            if (error instanceof Error) {
                setToken(error.message);
            } else {
                setToken("Error")
            }

        }

    }

    return (
        <>
        <h1>Login Page</h1>
        <form onSubmit={handleSubmit}>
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
            <input type="submit" />
        </form>
            <p>{token}</p>
        </>
    );
}

export default LoginPage;