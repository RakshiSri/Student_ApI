import { useEffect, useState, type FormEvent } from "react";
import type { Student, StudentInput } from "../types";

interface StudentDialogProps {
  student: Student | null;
  isSaving: boolean;
  saveError: string;
  onClose(): void;
  onSave(student: StudentInput): Promise<void>;
}

interface FormValues {
  name: string;
  rollNumber: string;
  email: string;
  enrolledAt: string;
  isActive: boolean;
  marks: string;
}

function getInitialValues(student: Student | null): FormValues {
  return {
    name: student?.name ?? "",
    rollNumber: student?.rollNumber ?? "",
    email: student?.email ?? "",
    enrolledAt: student?.enrolledAt
      ? new Date(student.enrolledAt).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    isActive: student?.isActive ?? true,
    marks: student?.marks.map(({ subject, score }) => `${subject}, ${score}`).join("\n") ?? "",
  };
}

export function StudentDialog({ student, isSaving, saveError, onClose, onSave }: StudentDialogProps) {
  const [values, setValues] = useState(() => getInitialValues(student));
  const [formError, setFormError] = useState("");

  useEffect(() => {
    setValues(getInitialValues(student));
    setFormError("");
  }, [student]);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const marks = values.marks
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const separator = line.lastIndexOf(",");
        if (separator < 1) {
          return null;
        }
        const subject = line.slice(0, separator).trim();
        const scoreText = line.slice(separator + 1).trim();
        const score = Number(scoreText);
        return subject && scoreText && Number.isFinite(score) ? { subject, score } : null;
      });

    if (marks.some((mark) => mark === null)) {
      setFormError("Enter each mark on a new line in the format: Subject, score.");
      return;
    }

    try {
      await onSave({
        name: values.name.trim(),
        rollNumber: values.rollNumber.trim(),
        email: values.email.trim(),
        enrolledAt: new Date(`${values.enrolledAt}T00:00:00`).toISOString(),
        isActive: values.isActive,
        marks: marks.filter((mark): mark is NonNullable<typeof mark> => mark !== null),
      });
    } catch {
      return;
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !isSaving) onClose();
    }}>
      <section className="dialog student-dialog" role="dialog" aria-modal="true" aria-labelledby="student-dialog-title">
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">{student ? "STUDENT RECORD" : "NEW RECORD"}</p>
            <h2 id="student-dialog-title">{student ? "Edit student" : "Add a student"}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close dialog" disabled={isSaving} onClick={onClose}>×</button>
        </div>

        <form className="student-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Full name
              <input required autoFocus value={values.name} onChange={(event) => update("name", event.target.value)} placeholder="e.g. Maya Chen" />
            </label>
            <label>
              Roll number
              <input required value={values.rollNumber} onChange={(event) => update("rollNumber", event.target.value)} placeholder="e.g. STU-1042" />
            </label>
            <label className="form-span">
              Email address
              <input required type="email" value={values.email} onChange={(event) => update("email", event.target.value)} placeholder="student@school.edu" />
            </label>
            <label>
              Enrolled on
              <input required type="date" value={values.enrolledAt} onChange={(event) => update("enrolledAt", event.target.value)} />
            </label>
            <label className="status-field">
              Status
              <span className="toggle-control">
                <input type="checkbox" checked={values.isActive} onChange={(event) => update("isActive", event.target.checked)} />
                <span>{values.isActive ? "Active" : "Inactive"}</span>
              </span>
            </label>
            <label className="form-span">
              Marks <span className="label-hint">Optional · one subject per line</span>
              <textarea rows={3} value={values.marks} onChange={(event) => update("marks", event.target.value)} placeholder={"Mathematics, 92\nScience, 87"} />
            </label>
          </div>

          {(formError || saveError) && <p className="form-error" role="alert">{formError || saveError}</p>}

          <div className="dialog-actions">
            <button className="button button-secondary" type="button" disabled={isSaving} onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={isSaving}>
              {isSaving ? "Saving…" : student ? "Save changes" : "Add student"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
