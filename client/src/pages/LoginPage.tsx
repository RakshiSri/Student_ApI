import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const registrationSuccess = (location.state as { registrationSuccess?: boolean } | null)?.registrationSuccess;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await signIn(email.trim(), password);
      navigate("/students", { replace: true });
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Unable to sign in. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-panel">
        <Link className="brand-lockup auth-brand" to="/" aria-label="Campus Desk home">
          <span className="brand-mark">C</span>
          <span>Campus<span className="brand-light">Desk</span></span>
        </Link>

        <div className="login-copy">
          <p className="eyebrow">STUDENT MANAGEMENT</p>
          <h1>Welcome back.</h1>
          <p>Sign in to manage your student records and keep your campus moving.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Email address
            <input autoComplete="username" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@school.edu" />
          </label>
          <label>
            Password
            <input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          </label>
          {registrationSuccess && <p className="success-message" role="status">Your account is ready. Sign in to continue.</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary login-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : "Sign in"}
            {!isSubmitting && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="login-footnote">New to Campus Desk? <Link to="/register">Create an account</Link></p>
      </section>
      <aside className="login-art" aria-label="Campus Desk">
        <div className="art-glow" />
        <div className="art-content">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-card">
            <div className="art-card-top"><span className="art-dot" /><span className="art-dot" /><span className="art-dot" /></div>
            <div className="art-card-title">Student overview</div>
            <div className="art-metric"><strong>248</strong><span>students enrolled</span></div>
            <div className="art-chart"><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="art-card-footer"><span>Enrollment growth</span><strong>+12.8%</strong></div>
          </div>
          <div className="art-caption">
            <span className="caption-line" />
            <p>Every student, <strong>in one place.</strong></p>
            <span>Simple tools for a thriving campus.</span>
          </div>
        </div>
        <span className="art-copyright">CAMPUS DESK · STUDENT ADMINISTRATION</span>
      </aside>
    </main>
  );
}
