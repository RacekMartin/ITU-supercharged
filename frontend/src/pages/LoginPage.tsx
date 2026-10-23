import '../css/AuthenticationPages.css';
import AuthPageLogo from '../components/ AuthPageLogo';
import { Link, useNavigate } from "react-router-dom";
import * as UserAuthViewModel from '../viewmodels/userAuthViewModel';
import { useState, type SubmitEvent } from 'react';


export default function LoginPage() {
    const navigate = useNavigate();

    async function handleSumbit(event: SubmitEvent) {
        event.preventDefault();

        const formData = new FormData(event.target);

        const email: string = String(formData.get('email-input'));
        const password: string = String(formData.get('password-input'));

        try {
            await UserAuthViewModel.login({
                email: String(formData.get("email-input") ?? ""),
                password: String(formData.get("password-input") ?? ""),
            });

            navigate('/notes');
        } catch (error) {
            console.error(error);
        }

    }

    return (
        <div className='auth-page-wrapper'>
            <div className="login-register-wrapper">
                <h2 className='auth-page-heading'>
                    Login
                </h2>
                <p className='message'>
                    Welcome Back!
                </p>
                <form onSubmit={handleSumbit} className='auth-form'>
                    <input id='email-input' name="email-input" placeholder="Email"></input>
                    <input id='password-input' name="password-input" type="password" placeholder="Password"></input>
                    <button type="submit">Login</button>
                </form>
                <Link className="link" to="/register">Dont have an account? Visit here for registration.</Link>
            </div>
            <AuthPageLogo />
        </div>

    );
}