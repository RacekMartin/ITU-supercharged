import '../css/AuthenticationPages.css';
import userApi from "../services/userApi";
import type { SubmitEvent } from 'react';
import { Link, useNavigate } from "react-router-dom";


export default function LoginPage() {
    const navigate = useNavigate();

    async function handleSumbit(event: SubmitEvent) {
        event.preventDefault();

        const formData = new FormData(event.target);

        try {
            await userApi.handleLogin({
                email: String(formData.get("email-input") ?? ""),
                password: String(formData.get("password-input") ?? ""),
            });

            navigate('/notes');
        } catch (error) {
            console.error(error);
        }

    }

    return (
        <div className="login-register-wrapper">
            <h2 className='auth-page-heading'>
                Login
            </h2>
            <p className='message'>
                Welcome Back!
            </p>
            <form onSubmit={handleSumbit} className='auth-form'>
                <input name="email-input" placeholder="Email"></input>
                <input name="password-input" type="password" placeholder="Password"></input>
                <button type="submit">Login</button>
            </form>
            <Link className="link" to="/register">Dont have an account? Visit here for registration.</Link>
        </div>
    );
}