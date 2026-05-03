// src/pages/admin/Education.tsx
// Full CRUD for Education entries + Certifications
// Pattern mirrors admin/Profile.tsx — SectionCard layout, inline toast, same design tokens
import { useState } from "react";
import {
  useEducation,
  useCreateEducation,
  useUpdateEducation,
  useDeleteEducation,
  useCertifications,
  useCreateCertification,
  useUpdateCertification,
  useDeleteCertification,
} from "../../hooks/useEducation";
import type { Education, Certification } from "../../types";

// ── Toast ─────────────────────────────────────────────────────────────────────
function useToast() {
  const [toast, setToast] = useState<{
    msg: string;
    type: "success" | "error";
  } | null>(null);
  const show = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };
  return { toast, show };
}

// ── Reusable label ────────────────────────────────────────────────────────────
function Label({
  children,
  htmlFor,
  hint,
}: {
  children: React.ReactNode;
  htmlFor?: string;
  hint?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      style={{
        fontSize: 13,
        fontWeight: 500,
        color: "var(--text-secondary)",
        display: "flex",
        alignItems: "baseline",
        gap: 8,
        marginBottom: 6,
      }}
    >
      {children}
      {hint && (
        <span
          style={{ fontSize: 11, color: "var(--text-faint)", fontWeight: 400 }}
        >
          {hint}
        </span>
      )}
    </label>
  );
}

// ── Section card wrapper ──────────────────────────────────────────────────────
function SectionCard({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-xl)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "18px 24px",
          borderBottom: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "var(--radius-md)",
            background: "var(--accent-primary-10)",
            border: "1px solid var(--accent-primary-20)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--accent-primary-h)",
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "var(--text-primary)",
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}
            >
              {subtitle}
            </div>
          )}
        </div>
      </div>
      <div style={{ padding: 24 }}>{children}</div>
    </div>
  );
}

// ── Confirm dialog ────────────────────────────────────────────────────────────
function Confirm({
  message,
  onYes,
  onNo,
}: {
  message: string;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(4px)",
      }}
      onClick={onNo}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-xl)",
          padding: "28px 24px",
          width: 340,
          boxShadow: "var(--shadow-lg)",
          animation: "fade-up 0.2s ease both",
        }}
      >
        <p
          style={{
            fontSize: 14,
            color: "var(--text-secondary)",
            marginBottom: 20,
            lineHeight: 1.6,
          }}
        >
          {message}
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="btn btn-secondary"
            style={{ flex: 1, fontSize: 13 }}
            onClick={onNo}
          >
            Cancel
          </button>
          <button
            onClick={onYes}
            style={{
              flex: 1,
              fontSize: 13,
              padding: "10px",
              borderRadius: "var(--radius-md)",
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.25)",
              color: "#ef4444",
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
              fontWeight: 500,
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Tag list editor (achievements / courses) ──────────────────────────────────
function TagListEditor({
  label,
  hint,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  hint?: string;
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");

  const add = () => {
    const v = input.trim();
    if (!v) return;
    onChange([...values, v]);
    setInput("");
  };

  return (
    <div>
      <Label hint={hint}>{label}</Label>
      {/* existing tags */}
      {values.length > 0 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 7,
            marginBottom: 10,
          }}
        >
          {values.map((v, i) => (
            <span
              key={i}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: 12,
                padding: "4px 10px",
                borderRadius: 99,
                background: "var(--accent-primary-10)",
                border: "1px solid var(--accent-primary-20)",
                color: "var(--accent-primary-h)",
              }}
            >
              {v}
              <button
                onClick={() => onChange(values.filter((_, idx) => idx !== i))}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "inherit",
                  padding: 0,
                  lineHeight: 1,
                  fontSize: 14,
                  opacity: 0.7,
                }}
                aria-label="remove"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="input"
          placeholder={placeholder ?? "Add item…"}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          style={{ flex: 1, fontSize: 13 }}
        />
        <button
          className="btn btn-ghost"
          onClick={add}
          style={{ fontSize: 13, padding: "10px 14px", flexShrink: 0 }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// EDUCATION FORM (create / edit)
// ═══════════════════════════════════════════════════════════════════════════════
const BLANK_EDU: Partial<Education> = {
  degree: "",
  school: "",
  location: "",
  period: "",
  gpa: "",
  description: "",
  achievements: [],
  courses: [],
};

function EducationForm({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial: Partial<Education>;
  onSave: (data: Partial<Education>) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<Partial<Education>>(initial);
  const set = <K extends keyof Education>(key: K, val: Education[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Row 1: degree + school */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div>
          <Label htmlFor="degree">Degree / Qualification *</Label>
          <input
            id="degree"
            className="input"
            placeholder="B.Sc. Computer Science"
            value={form.degree ?? ""}
            onChange={(e) => set("degree", e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="school">School / Institution *</Label>
          <input
            id="school"
            className="input"
            placeholder="MIT"
            value={form.school ?? ""}
            onChange={(e) => set("school", e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
      </div>

      {/* Row 2: location + period + gpa */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 120px",
          gap: 14,
        }}
      >
        <div>
          <Label htmlFor="location">Location</Label>
          <input
            id="location"
            className="input"
            placeholder="Cambridge, MA"
            value={form.location ?? ""}
            onChange={(e) => set("location", e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="period">Period *</Label>
          <input
            id="period"
            className="input"
            placeholder="2015 – 2019"
            value={form.period ?? ""}
            onChange={(e) => set("period", e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="gpa">GPA</Label>
          <input
            id="gpa"
            className="input"
            placeholder="3.9"
            value={form.gpa ?? ""}
            onChange={(e) => set("gpa", e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="desc">Description</Label>
        <textarea
          id="desc"
          className="input"
          rows={3}
          placeholder="Brief overview of your studies, specialization, or highlights…"
          value={form.description ?? ""}
          onChange={(e) => set("description", e.target.value)}
          style={{ resize: "vertical", fontSize: 13 }}
        />
      </div>

      {/* Achievements */}
      <TagListEditor
        label="Achievements"
        hint="press Enter or click Add"
        values={form.achievements ?? []}
        onChange={(v) => set("achievements", v)}
        placeholder="Dean's List, Thesis award…"
      />

      {/* Courses */}
      <TagListEditor
        label="Key Courses"
        hint="press Enter or click Add"
        values={form.courses ?? []}
        onChange={(v) => set("courses", v)}
        placeholder="Algorithms, Distributed Systems…"
      />

      {/* Actions */}
      <div
        style={{
          display: "flex",
          gap: 10,
          justifyContent: "flex-end",
          paddingTop: 4,
        }}
      >
        <button
          className="btn btn-secondary"
          style={{ fontSize: 13 }}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          className="btn btn-primary"
          style={{ fontSize: 13, opacity: saving ? 0.7 : 1 }}
          onClick={() => onSave(form)}
          disabled={
            saving ||
            !form.degree?.trim() ||
            !form.school?.trim() ||
            !form.period?.trim()
          }
        >
          {saving ? (
            <>
              <SpinnerIcon /> Saving…
            </>
          ) : (
            <>
              <SaveIcon /> Save
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// EDUCATION CARD (view + inline edit/delete)
// ═══════════════════════════════════════════════════════════════════════════════
function EduAdminCard({
  edu,
  onEdit,
  onDelete,
}: {
  edu: Education;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-xl)",
        padding: "18px 20px",
        display: "flex",
        alignItems: "flex-start",
        gap: 16,
      }}
    >
      {/* Icon */}
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "var(--radius-md)",
          flexShrink: 0,
          background: "var(--accent-primary-10)",
          border: "1px solid var(--accent-primary-20)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <GraduationIcon />
      </div>
      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <p
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "var(--text-primary)",
                letterSpacing: "-0.01em",
              }}
            >
              {edu.degree}
            </p>
            <p
              style={{
                fontSize: 12,
                color: "var(--accent-cyan)",
                fontWeight: 500,
                marginTop: 2,
              }}
            >
              {edu.school}
              {edu.location ? ` · ${edu.location}` : ""}
            </p>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: 11,
                color: "var(--text-muted)",
                background: "var(--bg-elevated)",
                borderRadius: "var(--radius-md)",
                padding: "3px 8px",
                border: "1px solid var(--border-default)",
              }}
            >
              {edu.period}
            </span>
            {edu.gpa && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--accent-primary-h)",
                  background: "var(--accent-primary-10)",
                  border: "1px solid var(--accent-primary-20)",
                  borderRadius: "var(--radius-md)",
                  padding: "3px 8px",
                }}
              >
                GPA {edu.gpa}
              </span>
            )}
          </div>
        </div>
        {edu.description && (
          <p
            style={{
              fontSize: 12,
              color: "var(--text-muted)",
              lineHeight: 1.6,
              marginTop: 8,
            }}
          >
            {edu.description}
          </p>
        )}
        {(edu.achievements.length > 0 || edu.courses.length > 0) && (
          <div
            style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 10 }}
          >
            {edu.achievements.slice(0, 2).map((a, i) => (
              <span
                key={i}
                style={{
                  fontSize: 10,
                  padding: "2px 8px",
                  borderRadius: 99,
                  background: "rgba(34,197,94,0.08)",
                  border: "1px solid rgba(34,197,94,0.18)",
                  color: "#22c55e",
                }}
              >
                {a}
              </span>
            ))}
            {edu.courses.slice(0, 3).map((c, i) => (
              <span
                key={i}
                className="badge badge-primary"
                style={{ fontSize: 10 }}
              >
                {c}
              </span>
            ))}
            {edu.achievements.length + edu.courses.length > 5 && (
              <span style={{ fontSize: 10, color: "var(--text-faint)" }}>
                +{edu.achievements.length + edu.courses.length - 5} more
              </span>
            )}
          </div>
        )}
      </div>
      {/* Actions */}
      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
        <button
          onClick={onEdit}
          className="btn btn-icon"
          title="Edit"
          style={{ width: 30, height: 30, padding: 0 }}
        >
          <EditIcon />
        </button>
        <button
          onClick={onDelete}
          style={{
            width: 30,
            height: 30,
            padding: 0,
            borderRadius: "var(--radius-md)",
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.18)",
            color: "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
          title="Delete"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CERTIFICATION FORM
// ═══════════════════════════════════════════════════════════════════════════════
const BLANK_CERT: Partial<Certification> = {
  name: "",
  issuer: "",
  year: new Date().getFullYear(),
  credentialId: "",
  url: "",
};

function CertForm({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial: Partial<Certification>;
  onSave: (data: Partial<Certification>) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<Partial<Certification>>(initial);
  const set = <K extends keyof Certification>(key: K, val: Certification[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div>
          <Label htmlFor="cname">Certification Name *</Label>
          <input
            id="cname"
            className="input"
            placeholder="AWS Solutions Architect"
            value={form.name ?? ""}
            onChange={(e) => set("name", e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="issuer">Issuing Organization *</Label>
          <input
            id="issuer"
            className="input"
            placeholder="Amazon Web Services"
            value={form.issuer ?? ""}
            onChange={(e) => set("issuer", e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "100px 1fr 1fr",
          gap: 14,
        }}
      >
        <div>
          <Label htmlFor="year">Year *</Label>
          <input
            id="year"
            type="number"
            className="input"
            min={2000}
            max={2099}
            value={form.year ?? ""}
            onChange={(e) => set("year", Number(e.target.value) as any)}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="credId">Credential ID *</Label>
          <input
            id="credId"
            className="input"
            placeholder="ABC-123-XYZ"
            value={form.credentialId ?? ""}
            onChange={(e) => set("credentialId", e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="certUrl">Verify URL</Label>
          <input
            id="certUrl"
            type="url"
            className="input"
            placeholder="https://…"
            value={form.url ?? ""}
            onChange={(e) => set("url", e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button
          className="btn btn-secondary"
          style={{ fontSize: 13 }}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          className="btn btn-primary"
          style={{ fontSize: 13, opacity: saving ? 0.7 : 1 }}
          onClick={() => onSave(form)}
          disabled={
            saving ||
            !form.name?.trim() ||
            !form.issuer?.trim() ||
            !form.credentialId?.trim()
          }
        >
          {saving ? (
            <>
              <SpinnerIcon /> Saving…
            </>
          ) : (
            <>
              <SaveIcon /> Save
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ── Cert admin row ────────────────────────────────────────────────────────────
function CertAdminRow({
  cert,
  onEdit,
  onDelete,
}: {
  cert: Certification;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: "var(--radius-md)",
          flexShrink: 0,
          background: "var(--accent-cyan-10)",
          border: "1px solid var(--accent-cyan-15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AwardIcon />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--text-primary)",
          }}
        >
          {cert.name}
        </p>
        <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
          {cert.issuer} · {cert.year} ·{" "}
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10 }}>
            {cert.credentialId}
          </span>
        </p>
      </div>
      {cert.url && (
        <a
          href={cert.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "var(--text-faint)", display: "flex" }}
          title="Verify"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </a>
      )}
      <div style={{ display: "flex", gap: 6 }}>
        <button
          onClick={onEdit}
          className="btn btn-icon"
          title="Edit"
          style={{ width: 28, height: 28, padding: 0 }}
        >
          <EditIcon size={13} />
        </button>
        <button
          onClick={onDelete}
          style={{
            width: 28,
            height: 28,
            padding: 0,
            borderRadius: "var(--radius-md)",
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.18)",
            color: "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
          title="Delete"
        >
          <TrashIcon size={13} />
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function AdminEducation() {
  const { toast, show } = useToast();

  // Education
  const { data: education = [], isLoading: eduLoading } = useEducation();
  const createEdu = useCreateEducation();
  const updateEdu = useUpdateEducation();
  const deleteEdu = useDeleteEducation();

  // Certifications
  const { data: certifications = [], isLoading: certLoading } =
    useCertifications();
  const createCert = useCreateCertification();
  const updateCert = useUpdateCertification();
  const deleteCert = useDeleteCertification();

  // UI state
  const [eduForm, setEduForm] = useState<{
    mode: "create" | "edit";
    data: Partial<Education>;
  } | null>(null);
  const [certForm, setCertForm] = useState<{
    mode: "create" | "edit";
    data: Partial<Certification>;
    id?: number;
  } | null>(null);
  const [confirmDel, setConfirmDel] = useState<{
    type: "edu" | "cert";
    id: number;
    label: string;
  } | null>(null);

  // ── Education save ──────────────────────────────────────────────────────────
  const handleEduSave = async (data: Partial<Education>) => {
    try {
      if (eduForm?.mode === "edit" && (data as Education).id) {
        await updateEdu.mutateAsync({ id: (data as Education).id, data });
        show("Education updated");
      } else {
        await createEdu.mutateAsync(data);
        show("Education entry added");
      }
      setEduForm(null);
    } catch {
      show("Save failed", "error");
    }
  };

  // ── Cert save ───────────────────────────────────────────────────────────────
  const handleCertSave = async (data: Partial<Certification>) => {
    try {
      if (certForm?.mode === "edit" && certForm.id) {
        await updateCert.mutateAsync({ id: certForm.id, data });
        show("Certification updated");
      } else {
        await createCert.mutateAsync(data);
        show("Certification added");
      }
      setCertForm(null);
    } catch {
      show("Save failed", "error");
    }
  };

  // ── Confirm delete ──────────────────────────────────────────────────────────
  const handleConfirmDelete = async () => {
    if (!confirmDel) return;
    const { type, id, label } = confirmDel;
    setConfirmDel(null);
    try {
      if (type === "edu") {
        await deleteEdu.mutateAsync(id);
        show(`"${label}" deleted`);
      } else {
        await deleteCert.mutateAsync(id);
        show(`"${label}" deleted`);
      }
    } catch {
      show("Delete failed", "error");
    }
  };

  const isLoading = eduLoading || certLoading;

  return (
    <div
      style={{
        maxWidth: 860,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 80,
            right: 24,
            zIndex: 999,
            padding: "12px 20px",
            borderRadius: "var(--radius-lg)",
            background:
              toast.type === "success"
                ? "rgba(34,197,94,0.12)"
                : "rgba(239,68,68,0.12)",
            border: `1px solid ${toast.type === "success" ? "rgba(34,197,94,0.28)" : "rgba(239,68,68,0.28)"}`,
            color: toast.type === "success" ? "#22c55e" : "#ef4444",
            fontSize: 14,
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "var(--shadow-lg)",
            animation: "fade-up 0.3s ease both",
          }}
        >
          {toast.type === "success" ? <CheckIcon /> : <AlertIcon />}
          {toast.msg}
        </div>
      )}

      {/* Confirm */}
      {confirmDel && (
        <Confirm
          message={`Delete "${confirmDel.label}"? This cannot be undone.`}
          onYes={handleConfirmDelete}
          onNo={() => setConfirmDel(null)}
        />
      )}

      {/* Page header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "var(--text-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            Education
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>
            Manage your academic background and professional certifications.
          </p>
        </div>
      </div>

      {/* ── EDUCATION ENTRIES ─────────────────────────────────────────────── */}
      <SectionCard
        title="Education"
        subtitle="Degrees, diplomas, bootcamps — all formal learning"
        icon={<GraduationIcon />}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Existing entries */}
          {isLoading ? (
            [1, 2].map((i) => (
              <div
                key={i}
                style={{
                  height: 92,
                  borderRadius: "var(--radius-xl)",
                  background:
                    "linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%)",
                  backgroundSize: "200% 100%",
                  animation: "edu-admin-shimmer 1.4s ease-in-out infinite",
                  animationDelay: `${i * 100}ms`,
                }}
              />
            ))
          ) : education.length === 0 && !eduForm ? (
            <div
              style={{
                padding: "32px 24px",
                textAlign: "center",
                color: "var(--text-faint)",
                fontSize: 13,
                border: "1px dashed var(--border-strong)",
                borderRadius: "var(--radius-lg)",
              }}
            >
              No education entries yet — add one below
            </div>
          ) : (
            education.map((edu) =>
              eduForm?.mode === "edit" &&
              (eduForm.data as Education)?.id === edu.id ? (
                // inline edit form
                <div
                  key={edu.id}
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--accent-primary)",
                    borderRadius: "var(--radius-xl)",
                    padding: 20,
                  }}
                >
                  <EducationForm
                    initial={eduForm.data}
                    onSave={handleEduSave}
                    onCancel={() => setEduForm(null)}
                    saving={updateEdu.isPending}
                  />
                </div>
              ) : (
                <EduAdminCard
                  key={edu.id}
                  edu={edu}
                  onEdit={() => setEduForm({ mode: "edit", data: { ...edu } })}
                  onDelete={() =>
                    setConfirmDel({
                      type: "edu",
                      id: edu.id,
                      label: edu.degree,
                    })
                  }
                />
              ),
            )
          )}

          {/* Create form */}
          {eduForm?.mode === "create" ? (
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--accent-primary)",
                borderRadius: "var(--radius-xl)",
                padding: 20,
              }}
            >
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "var(--accent-primary-h)",
                  marginBottom: 16,
                }}
              >
                New Education Entry
              </p>
              <EducationForm
                initial={BLANK_EDU}
                onSave={handleEduSave}
                onCancel={() => setEduForm(null)}
                saving={createEdu.isPending}
              />
            </div>
          ) : (
            <button
              className="btn btn-ghost"
              style={{
                fontSize: 13,
                width: "100%",
                justifyContent: "center",
                borderStyle: "dashed",
              }}
              onClick={() =>
                setEduForm({ mode: "create", data: { ...BLANK_EDU } })
              }
            >
              <PlusIcon /> Add Education Entry
            </button>
          )}
        </div>
      </SectionCard>

      {/* ── CERTIFICATIONS ────────────────────────────────────────────────── */}
      <SectionCard
        title="Certifications"
        subtitle="Professional credentials and online course certificates"
        icon={<AwardIcon />}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Existing certs */}
          {isLoading ? (
            [1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  height: 60,
                  borderRadius: "var(--radius-lg)",
                  background:
                    "linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%)",
                  backgroundSize: "200% 100%",
                  animation: "edu-admin-shimmer 1.4s ease-in-out infinite",
                }}
              />
            ))
          ) : certifications.length === 0 && !certForm ? (
            <div
              style={{
                padding: "28px 24px",
                textAlign: "center",
                color: "var(--text-faint)",
                fontSize: 13,
                border: "1px dashed var(--border-strong)",
                borderRadius: "var(--radius-lg)",
              }}
            >
              No certifications yet — add one below
            </div>
          ) : (
            certifications.map((cert) =>
              certForm?.mode === "edit" && certForm.id === cert.id ? (
                <div
                  key={cert.id}
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--accent-primary)",
                    borderRadius: "var(--radius-xl)",
                    padding: 18,
                  }}
                >
                  <CertForm
                    initial={certForm.data}
                    onSave={handleCertSave}
                    onCancel={() => setCertForm(null)}
                    saving={updateCert.isPending}
                  />
                </div>
              ) : (
                <CertAdminRow
                  key={cert.id}
                  cert={cert}
                  onEdit={() =>
                    setCertForm({
                      mode: "edit",
                      data: { ...cert },
                      id: cert.id,
                    })
                  }
                  onDelete={() =>
                    setConfirmDel({
                      type: "cert",
                      id: cert.id,
                      label: cert.name,
                    })
                  }
                />
              ),
            )
          )}

          {/* Create form */}
          {certForm?.mode === "create" ? (
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--accent-primary)",
                borderRadius: "var(--radius-xl)",
                padding: 18,
              }}
            >
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "var(--accent-primary-h)",
                  marginBottom: 14,
                }}
              >
                New Certification
              </p>
              <CertForm
                initial={BLANK_CERT}
                onSave={handleCertSave}
                onCancel={() => setCertForm(null)}
                saving={createCert.isPending}
              />
            </div>
          ) : (
            <button
              className="btn btn-ghost"
              style={{
                fontSize: 13,
                width: "100%",
                justifyContent: "center",
                borderStyle: "dashed",
              }}
              onClick={() =>
                setCertForm({ mode: "create", data: { ...BLANK_CERT } })
              }
            >
              <PlusIcon /> Add Certification
            </button>
          )}
        </div>
      </SectionCard>

      <style>{`
        @keyframes edu-admin-shimmer {
          0%   { background-position: 200% 0 }
          100% { background-position: -200% 0 }
        }
      `}</style>
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────
function GraduationIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}
function AwardIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}
function EditIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
function TrashIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
function SaveIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      style={{ animation: "spin 0.7s linear infinite" }}
    >
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function AlertIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
