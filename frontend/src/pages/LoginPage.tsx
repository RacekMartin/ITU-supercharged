import '../css/AuthenticationPages.css';
import AuthPageLogo from '../components/ AuthPageLogo';
import ErrorPopup from '../components/ErrorPopup';
import { Link, useNavigate } from "react-router-dom";
import { useUserAuthViewModel } from '../viewmodels/useUserAuthViewModel';
import { type SubmitEvent } from 'react';


export default function LoginPage() {
    const navigate = useNavigate();
    const viewModel = useUserAuthViewModel();

    async function handleSumbit(event: SubmitEvent) {
        event.preventDefault();

        const formData = new FormData(event.target);

        const loginSuccess = await viewModel.login({
            email: String(formData.get("email-input") ?? "").trim(),
            password: String(formData.get("password-input") ?? ""),
        });

        if (loginSuccess) {
            navigate('/notes');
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
                <form onSubmit={handleSumbit} className='auth-form' method='post'>
                    <input id='email-input' name="email-input" placeholder="Email"></input>
                    <input id='password-input' name="password-input" type="password" placeholder="Password"></input>
                    <button type="submit">Login</button>
                </form>
                <Link className="link" to="/register">Dont have an account? Visit here for registration.</Link>
            </div>
            <AuthPageLogo />

            {viewModel.displayError && 
            <ErrorPopup errorMsg={`${viewModel.errorMessage}`} />}
        </div>

    );
}