import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError, authApi } from "../api/client";

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await authApi.register(name.trim(), email.trim(), password);
      navigate("/login", { replace: true, state: { registrationSuccess: true } });
    } catch (requestError) {
      setError(requestError instanceof ApiError
        ? requestError.message
        : "Unable to create your account. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-shell register-shell">
      <section className="login-panel">
        <Link className="brand-lockup auth-brand" to="/" aria-label="Campus Desk home">
          <span className="brand-mark">C</span>
          <span>Campus<span className="brand-light">Desk</span></span>
        </Link>

        <div className="login-copy">
          <p className="eyebrow">GET STARTED</p>
          <h1>Create your account.</h1>
          <p>Set up your access to keep student records organized in one place.</p>
        </div>

        <form className="login-form register-form" onSubmit={handleSubmit}>
          <label>
            Full name
            <input autoComplete="name" type="text" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
          </label>
          <label>
            Email address
            <input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@school.edu" />
          </label>
          <label>
            Password
            <input autoComplete="new-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a password" />
          </label>
          <label>
            Confirm password
            <input autoComplete="new-password" type="password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your password again" />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary login-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account…" : "Create account"}
            {!isSubmitting && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="login-footnote">Already have an account? <Link to="/login">Sign in</Link></p>
      </section>

      <aside className="login-art register-art" aria-label="Campus Desk account benefits">
        <div className="register-art-content">
          <span className="register-art-kicker">A FOCUSED WORKSPACE</span>
          <h2>Make room for the work that matters.</h2>
          <p>Your student directory stays connected to the secure system your team already uses.</p>
          <div className="register-benefits">
            <span><i>✓</i> One organized student directory</span>
            <span><i>✓</i> Secure sign-in for your account</span>
            <span><i>✓</i> Updates whenever you need them</span>
          </div>
          <div className="register-orbit" aria-hidden="true">C</div>
        </div>
        <span className="art-copyright">CAMPUS DESK · STUDENT ADMINISTRATION</span>
      </aside>
    </main>
  );
}
