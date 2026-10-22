import '../css/AuthenticationPages.css';
import { Link } from "react-router-dom";

export default function RegisterPage() {
    return (
        <div className="login-register-wrapper">
            <h2 className='auth-page-heading'>
                Registration
            </h2>
            <p className='message'>
                Register your account to start
            </p>
            <form action="/login" method="post" className='auth-form'>
                <input name="name-input" placeholder="Full Name"></input>
                <input name="email-input" placeholder="Email"></input>
                <input name="password-input" type="password" placeholder="Password"></input>
                <button type="submit">Register</button>
            </form>
            <Link className="link" to="/login">Already have an account? Visit here for login.</Link>
        </div>
    );
}