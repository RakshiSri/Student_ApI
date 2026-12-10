import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, studentsApi } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { StudentDialog } from "../components/StudentDialog";
import type { Student, StudentInput, StudentListResponse, StudentSort } from "../types";

const PAGE_SIZE = 10;

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function highestMark(student: Student): string {
  if (student.marks.length === 0) return "—";
  return String(student.marks.reduce((highest, mark) => Math.max(highest, mark.score), -Infinity));
}

export function StudentsPage() {
  const { signOut } = useAuth();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<StudentSort>("default");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<StudentListResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dialogStudent, setDialogStudent] = useState<Student | null | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<Student | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");

    studentsApi.list(page, PAGE_SIZE, debouncedSearch, sort)
      .then((response) => {
        if (active) setResult(response);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(requestError instanceof Error ? requestError.message : "Could not load student records.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, debouncedSearch, sort]);

  const reload = useCallback(async () => {
    const response = await studentsApi.list(page, PAGE_SIZE, debouncedSearch, sort);
    setResult(response);
  }, [page, debouncedSearch, sort]);

  async function saveStudent(student: StudentInput) {
    setIsSaving(true);
    setError("");
    try {
      if (dialogStudent) {
        await studentsApi.update(dialogStudent._id, student);
        setNotice("Student details updated.");
      } else {
        await studentsApi.create(student);
        setNotice("Student added to the directory.");
        setPage(1);
      }
      setDialogStudent(undefined);
      await reload();
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Unable to save this student.";
      setError(message);
      throw requestError;
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteStudent() {
    if (!pendingDelete) return;
    setError("");
    try {
      await studentsApi.delete(pendingDelete._id);
      setNotice(`${pendingDelete.name} was removed.`);
      setPendingDelete(null);
      const newTotal = Math.max(0, (result?.total ?? 1) - 1);
      const lastPage = Math.max(1, Math.ceil(newTotal / PAGE_SIZE));
      if (page > lastPage) {
        setPage(lastPage);
      } else {
        await reload();
      }
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Unable to delete this student.");
      setPendingDelete(null);
    }
  }

  const students = result?.data ?? [];
  const totalPages = result?.totalPages ?? 0;
  const total = result?.total ?? 0;

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <Link className="brand-lockup dashboard-brand" to="/" aria-label="Campus Desk home">
          <span className="brand-mark">C</span>
          <span>Campus<span className="brand-light">Desk</span></span>
        </Link>
        <div className="topbar-right">
          <span className="topbar-label">STUDENT ADMINISTRATION</span>
          <span className="topbar-avatar" aria-hidden="true">AD</span>
          <button className="sign-out-button" type="button" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="page-heading">
          <div>
            <p className="eyebrow">DIRECTORY</p>
            <h1>Students</h1>
            <p className="page-subtitle">A clear view of every student in your campus.</p>
          </div>
          <button className="button button-primary add-button" type="button" onClick={() => setDialogStudent(null)}>
            <span aria-hidden="true">+</span> Add student
          </button>
        </div>

        <section className="summary-card" aria-label="Student directory summary">
          <div className="summary-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M16 20v-1.6a3.4 3.4 0 0 0-3.4-3.4H6.4A3.4 3.4 0 0 0 3 18.4V20m16-9a3 3 0 0 1 2 2.8V16m-7-13.2a4 4 0 0 1 0 7.8M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div className="summary-copy">
            <span>Total students</span>
            <strong>{isLoading && !result ? "—" : total.toLocaleString()}</strong>
          </div>
          <span className="summary-divider" />
          <p className="summary-note">Your student directory, always up to date.</p>
          <span className="summary-decoration" aria-hidden="true">C</span>
        </section>

        <section className="directory-panel" aria-label="Student records">
          <div className="directory-toolbar">
            <div>
              <h2>All students</h2>
              <p>{total === 1 ? "1 student record" : `${total.toLocaleString()} student records`}</p>
            </div>
            <div className="toolbar-actions">
              <label className="sort-field">
                <span>Sort</span>
                <select aria-label="Sort students" value={sort} onChange={(event) => {
                  setSort(event.currentTarget.value === "marks" ? "marks" : "default");
                  setPage(1);
                }}>
                  <option value="default">Default order</option>
                  <option value="marks">Marks: highest first</option>
                </select>
              </label>
              <label className="search-field">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7" /><path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                <input aria-label="Search students by name" placeholder="Search students…" value={search} onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }} />
                {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}>×</button>}
              </label>
            </div>
          </div>

          {notice && <div className="notice-banner" role="status">{notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice("")}>×</button></div>}
          {error && <div className="error-banner" role="alert">{error}</div>}

          <div className="table-scroll">
            <table className="student-table">
              <thead>
                <tr>
                  <th scope="col">STUDENT</th>
                  <th scope="col">ROLL NUMBER</th>
                  <th scope="col">EMAIL ADDRESS</th>
                  <th scope="col">ENROLLED</th>
                  <th scope="col">BEST MARK</th>
                  <th scope="col">STATUS</th>
                  <th scope="col"><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {isLoading && students.length === 0 && (
                  <tr><td className="table-message" colSpan={7}><span className="spinner" />Loading student records…</td></tr>
                )}
                {!isLoading && !error && students.length === 0 && (
                  <tr><td className="table-message empty-message" colSpan={7}>
                    <span className="empty-icon" aria-hidden="true">⌕</span>
                    <strong>{debouncedSearch ? "No students found" : "Your directory is empty"}</strong>
                    <span>{debouncedSearch ? "Try a different name or clear your search." : "Add your first student to get started."}</span>
                  </td></tr>
                )}
                {students.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <div className="student-identity">
                        <span className="student-avatar">{initials(student.name)}</span>
                        <span className="student-name">{student.name}</span>
                      </div>
                    </td>
                    <td className="roll-number">{student.rollNumber}</td>
                    <td className="student-email">{student.email}</td>
                    <td className="enrolled-date">{formatDate(student.enrolledAt)}</td>
                    <td className="best-mark">{highestMark(student)}</td>
                    <td><span className={`status-pill ${student.isActive ? "status-active" : "status-inactive"}`}><i />{student.isActive ? "Active" : "Inactive"}</span></td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button" type="button" aria-label={`Edit ${student.name}`} onClick={() => setDialogStudent(student)}>
                          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m12.9 3.6 3.5 3.5M4 16l3.2-.7L16 6.5a1.8 1.8 0 0 0-2.5-2.5l-8.8 8.8L4 16Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                        <button className="icon-button danger-icon" type="button" aria-label={`Delete ${student.name}`} onClick={() => setPendingDelete(student)}>
                          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.5 6h11m-9.8 0 .7 10h6.2l.7-10M8 6V4h4v2m-3 3v4m2-4v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <span>
              {total === 0 ? "No records" : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total.toLocaleString()}`}
            </span>
            <div className="pagination-controls">
              <button type="button" disabled={page <= 1 || isLoading} onClick={() => setPage((current) => Math.max(1, current - 1))}>← <span>Previous</span></button>
              <span className="page-indicator">{totalPages ? `${page} / ${totalPages}` : "0 / 0"}</span>
              <button type="button" disabled={page >= totalPages || isLoading} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}><span>Next</span> →</button>
            </div>
          </div>
        </section>

        <footer className="dashboard-footer"><span>© {new Date().getFullYear()} Campus Desk</span><span>Student administration, made simple.</span></footer>
      </main>

      {dialogStudent !== undefined && (
        <StudentDialog
          student={dialogStudent}
          isSaving={isSaving}
          saveError={error}
          onClose={() => setDialogStudent(undefined)}
          onSave={saveStudent}
        />
      )}

      {pendingDelete && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPendingDelete(null);
        }}>
          <section className="dialog confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" aria-describedby="delete-description">
            <span className="confirm-icon" aria-hidden="true">!</span>
            <h2 id="delete-title">Delete student?</h2>
            <p id="delete-description">This will permanently remove <strong>{pendingDelete.name}</strong> from the directory.</p>
            <div className="dialog-actions">
              <button className="button button-secondary" type="button" onClick={() => setPendingDelete(null)}>Keep student</button>
              <button className="button button-danger" type="button" onClick={deleteStudent}>Delete record</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
