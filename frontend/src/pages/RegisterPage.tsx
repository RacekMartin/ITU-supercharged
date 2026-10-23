import '../css/AuthenticationPages.css';
import AuthPageLogo from '../components/ AuthPageLogo';
import { Link, useNavigate } from "react-router-dom";
import * as UserAuthViewModel from '../viewmodels/userAuthViewModel';
import type { SubmitEvent } from 'react';

export default function RegisterPage() {
    const navigate = useNavigate();

    async function handleSumbit(event: SubmitEvent) {
        event.preventDefault();

        const formData = new FormData(event.target);

        try {
            await UserAuthViewModel.register({
                name: String(formData.get("name-input") ?? ""),
                email: String(formData.get("email-input") ?? ""),
                password: String(formData.get("password-input") ?? ""),
            });

            navigate('/notes');
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className='auth-page-wrapper'>
            <div className="login-register-wrapper">
                <h2 className='auth-page-heading'>
                    Registration
                </h2>
                <p className='message'>
                    Register your account to start
                </p>
                <form onSubmit={handleSumbit} className='auth-form'>
                    <input name="name-input" placeholder="Full Name"></input>
                    <input name="email-input" placeholder="Email"></input>
                    <input name="password-input" type="password" placeholder="Password"></input>
                    <button type="submit">Register</button>
                </form>
                <Link className="link" to="/login">Already have an account? Visit here for login.</Link>
            </div>
            <AuthPageLogo />
        </div>
    );
}