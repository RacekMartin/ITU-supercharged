import '../css/AuthenticationPages.css';
import { Link } from "react-router-dom";


export default function LoginPage() {
    return (
        <div className="login-register-wrapper">
            <h2 className='auth-page-heading'>
                Login
            </h2>
            <p className='message'>
                Welcome Back!
            </p>
            <form action="/login" method="post" className='auth-form'>
                <input name="email-input" placeholder="Email"></input>
                <input name="password-input" type="password" placeholder="Password"></input>
                <button type="submit">Login</button>
            </form>
            <Link className="link" to="/register">Dont have an account? Visit here for registration.</Link>
        </div>
    );
}