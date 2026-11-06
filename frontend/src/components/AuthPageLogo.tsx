// author: Martin Mezei [xmezeim00]

import "../css/AuthPageLogo.css";
import logo from "../assets/logo.svg";

export default function AuthPageLogo() {
  return (
    <div className="auth-page-logo">
      <div className="auth-logo-wrapper">
        <img src={logo} alt="logo" />
      </div>
    </div>
  );
}
