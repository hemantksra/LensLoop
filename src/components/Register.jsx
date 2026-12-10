import { useState } from "react";

// This component renders the account registration form and validates new users.
function Register({ onRegister, onSwitchToLogin }) {
  // State for registration form fields.
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handles form submission and sends new account details to App.
  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const result = await onRegister({
      fullName,
      username,
      email,
      password,
      confirmPassword,
    });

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

      <h2 className="auth-title">Create an account</h2>

      {/* Validation error message */}
      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {/* Registration form fields */}
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="register-fullname">Full Name</label>
          <input
            id="register-fullname"
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Jane Doe"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="register-username">Username</label>
          <input
            id="register-username"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="janedoe"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="register-email">Email Address</label>
          <input
            id="register-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="jane@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create a password"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="register-confirm-password">Confirm Password</label>
          <input
            id="register-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Re-enter your password"
            required
          />
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      {/* Switch back to login view */}
      <div className="auth-switch">
        <span>Already have an account? </span>
        <button
          type="button"
          className="link-button"
          onClick={onSwitchToLogin}
        >
          Login
        </button>
      </div>
    </div>
  );
}

export default Register;
