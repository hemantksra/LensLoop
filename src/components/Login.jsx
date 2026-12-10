import { useState } from "react";

// This component renders the login form and handles user sign-in.
function Login({ onLogin, onSwitchToRegister, noticeMessage }) {
  // State for form inputs and feedback messages.
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handles form submission and forwards credentials to App.
  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const result = await onLogin(identifier, password);

    if (!result.success) {
      setErrorMessage(result.error);
    }

    setIsSubmitting(false);
  }

  return (
    <div className="auth-card">
      {/* Header and tagline */}
      <div className="auth-header">
        <h1 className="auth-logo">LensLoop</h1>
        <p className="auth-tagline">A community through the lens.</p>
      </div>

      <h2 className="auth-title">Log in to your account</h2>

      {/* Success notice after creating a new account */}
      {noticeMessage && <p className="success-message">{noticeMessage}</p>}

      {/* Validation or credential error message */}
      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {/* Login form fields */}
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="login-identifier">Email or Username</label>
          <input
            id="login-identifier"
            type="text"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder="Enter your email or username"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>

      {/* Switch to account registration */}
      <div className="auth-switch">
        <span>New to LensLoop? </span>
        <button
          type="button"
          className="link-button"
          onClick={onSwitchToRegister}
        >
          Create Account
        </button>
      </div>
    </div>
  );
}

export default Login;
