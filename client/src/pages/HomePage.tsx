import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <div className="home-shell">
      <header className="home-nav">
        <Link className="brand-lockup public-brand" to="/" aria-label="Campus Desk home">
          <span className="brand-mark">C</span>
          <span>Campus<span className="brand-light">Desk</span></span>
        </Link>
        <nav aria-label="Account navigation">
          <Link className="home-signin" to="/login">Sign in</Link>
          <Link className="button button-primary home-cta" to="/register">Create account <span aria-hidden="true">→</span></Link>
        </nav>
      </header>

      <main>
        <section className="home-hero">
          <div className="home-copy">
            <p className="eyebrow">A CLEARER WAY TO MANAGE STUDENTS</p>
            <h1>Every student.<br /><span>Right where you need them.</span></h1>
            <p className="home-description">
              Keep student records organized in one simple workspace. Find the details you need, make updates, and get back to what matters.
            </p>
            <div className="home-actions">
              <Link className="button button-primary home-primary-cta" to="/register">Get started <span aria-hidden="true">→</span></Link>
              <Link className="home-secondary-cta" to="/login">Already have an account? <strong>Sign in</strong></Link>
            </div>
            <div className="home-assurance"><span aria-hidden="true">✓</span> One organized directory for your team</div>
          </div>

          <div className="home-visual" aria-label="Illustration of the student directory">
            <div className="visual-orbit visual-orbit-one" />
            <div className="visual-orbit visual-orbit-two" />
            <div className="preview-card">
              <div className="preview-topbar">
                <span className="preview-mark">C</span>
                <span className="preview-title">Student directory</span>
                <span className="preview-menu">•••</span>
              </div>
              <div className="preview-heading">
                <div><span>DIRECTORY</span><strong>All students</strong></div>
                <span className="preview-add">+ Add student</span>
              </div>
              <div className="preview-search"><span aria-hidden="true">⌕</span> Search by student name</div>
              <div className="preview-columns"><span>STUDENT</span><span>ROLL NO.</span><span>STATUS</span></div>
              <div className="preview-student">
                <span className="preview-avatar avatar-mint">MC</span><strong>Maya Chen</strong><span>STU-1042</span><i>Active</i>
              </div>
              <div className="preview-student">
                <span className="preview-avatar avatar-sand">JR</span><strong>Jordan Rivera</strong><span>STU-1043</span><i>Active</i>
              </div>
              <div className="preview-student">
                <span className="preview-avatar avatar-lavender">AK</span><strong>Amira Khan</strong><span>STU-1044</span><i>Active</i>
              </div>
              <div className="preview-footer"><span>Showing 1–3 students</span><span>‹ &nbsp; 1 &nbsp; ›</span></div>
            </div>
            <div className="visual-note"><span className="visual-note-icon">✓</span><span><strong>All in one place</strong><small>Records stay easy to find</small></span></div>
          </div>
        </section>

        <section className="home-benefits" aria-label="What you can do">
          <article>
            <span className="benefit-number">01</span>
            <div><h2>Keep records together</h2><p>Names, contact details, enrollment, and marks in one directory.</p></div>
          </article>
          <article>
            <span className="benefit-number">02</span>
            <div><h2>Find students quickly</h2><p>Search by name and move through records with pagination.</p></div>
          </article>
          <article>
            <span className="benefit-number">03</span>
            <div><h2>Make updates with ease</h2><p>Add, edit, and remove student records from a focused dashboard.</p></div>
          </article>
        </section>
      </main>

      <footer className="home-footer">
        <span className="footer-brand">Campus<span>Desk</span></span>
        <span>Student administration, made simple.</span>
      </footer>
    </div>
  );
}
