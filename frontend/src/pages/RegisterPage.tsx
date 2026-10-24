
// css
import '../css/AuthenticationPages.css';
// components
import AuthPageLogo from '../components/ AuthPageLogo';
import ErrorPopup from '../components/ErrorPopup';
// other
import { Link, useNavigate } from "react-router-dom";
import { useUserAuthViewModel } from '../viewmodels/useUserAuthViewModel';
import type { SubmitEvent } from 'react';

export default function RegisterPage() {
    const navigate = useNavigate();
    const viewModel = useUserAuthViewModel();

    const handleSumbit = async (event: SubmitEvent) => {
        event.preventDefault();

        const formData = new FormData(event.target);

        const registerSuccess = await viewModel.register({
            name: String(formData.get("name-input") ?? "").trim(),
            email: String(formData.get("email-input") ?? "").trim(),
            password: String(formData.get("password-input") ?? ""),
        });

        if (registerSuccess) {
            navigate('/notes');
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
                <form onSubmit={handleSumbit} className='auth-form' method='post'>
                    <input name="name-input" placeholder="Full Name"></input>
                    <input name="email-input" placeholder="Email"></input>
                    <input name="password-input" type="password" placeholder="Password"></input>
                    <button type="submit">Register</button>
                </form>
                <Link className="link" to="/login">Already have an account? Visit here for login.</Link>
            </div>
            <AuthPageLogo />

            {viewModel.displayError &&
                <ErrorPopup errorMsg={`${viewModel.errorMessage}`} />}
        </div>
    );
}