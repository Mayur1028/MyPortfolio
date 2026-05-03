// src/pages/admin/Experience.tsx
// Full CRUD for work experience:
//  - List view: cards with drag-to-reorder hint + quick actions
//  - Slide-over form: all fields including achievements[] and technologies[]
//  - Delete confirm dialog
//  - Toast feedback

import { useState } from "react";
import {
  useExperiences,
  useCreateExperience,
  useUpdateExperience,
  useDeleteExperience,
} from "../../hooks/useExperiences";
import type { Experience } from "../../types";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type FormData = Omit<Experience, "id" | "order">;

const EMPTY_FORM: FormData = {
  title: "",
  company: "",
  location: "",
  period: "",
  type: "Full-time",
  description: "",
  achievements: [],
  technologies: [],
  link: null,
};

const TYPE_OPTIONS = [
  "Full-time",
  "Freelance",
  "Part-time",
  "Contract",
  "Internship",
];

const TYPE_COLORS: Record<string, string> = {
  "Full-time": "#818cf8",
  Freelance: "#38bdf8",
  "Part-time": "#34d399",
  Contract: "#fbbf24",
  Internship: "#fb7185",
};

// ─────────────────────────────────────────────────────────────────────────────
// Toast
// ─────────────────────────────────────────────────────────────────────────────
function useToast() {
  const [t, setT] = useState<{ msg: string; ok: boolean } | null>(null);
  const show = (msg: string, ok = true) => {
    setT({ msg, ok });
    setTimeout(() => setT(null), 2800);
  };
  return { t, show };
}

// ─────────────────────────────────────────────────────────────────────────────
// TagInput — comma/Enter separated tag list
// ─────────────────────────────────────────────────────────────────────────────
function TagInput({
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
    const trimmed = input.trim();
    if (!trimmed) return;
    if (!values.includes(trimmed)) onChange([...values, trimmed]);
    setInput("");
  };

  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="adm-label">
        {label}
        {hint && <span className="adm-hint">{hint}</span>}
      </label>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 7,
          marginBottom: values.length ? 10 : 0,
        }}
      >
        {values.map((v, i) => (
          <span key={i} className="adm-tag">
            {v}
            <button
              type="button"
              onClick={() => remove(i)}
              className="adm-tag-x"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="input"
          placeholder={placeholder ?? "Type and press Enter"}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          style={{ flex: 1, fontSize: 13 }}
        />
        <button
          type="button"
          onClick={add}
          className="btn btn-secondary"
          style={{ fontSize: 13, padding: "9px 14px", flexShrink: 0 }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AchievementList — ordered bullet list editor
// ─────────────────────────────────────────────────────────────────────────────
function AchievementList({
  values,
  onChange,
}: {
  values: string[];
  onChange: (v: string[]) => void;
}) {
  const [input, setInput] = useState("");

  const add = () => {
    const t = input.trim();
    if (!t) return;
    onChange([...values, t]);
    setInput("");
  };
  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="adm-label">
        Achievements
        <span className="adm-hint">
          bullet-point highlights shown on expand
        </span>
      </label>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          marginBottom: values.length ? 10 : 0,
        }}
      >
        {values.map((v, i) => (
          <div key={i} className="adm-achievement-row">
            <span className="adm-achievement-dot" />
            <span
              style={{ flex: 1, fontSize: 13, color: "var(--text-secondary)" }}
            >
              {v}
            </span>
            <button
              type="button"
              onClick={() => remove(i)}
              className="adm-tag-x"
              style={{ fontSize: 16 }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="input"
          placeholder="e.g. Reduced API latency by 40%"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          style={{ flex: 1, fontSize: 13 }}
        />
        <button
          type="button"
          onClick={add}
          className="btn btn-secondary"
          style={{ fontSize: 13, padding: "9px 14px", flexShrink: 0 }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Experience form (slide-over panel)
// ─────────────────────────────────────────────────────────────────────────────
function ExperienceForm({
  initial,
  onSave,
  onClose,
  saving,
}: {
  initial: FormData;
  onSave: (d: FormData) => void;
  onClose: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<FormData>(initial);
  const set = <K extends keyof FormData>(key: K, val: FormData[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const valid = form.title.trim() && form.company.trim() && form.period.trim();

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-slideover" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="adm-slideover-header">
          <div>
            <h2 className="adm-slideover-title">
              {initial.title ? "Edit Experience" : "Add Experience"}
            </h2>
            <p
              style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}
            >
              Fill in the details for this position
            </p>
          </div>
          <button onClick={onClose} className="adm-close-btn">
            <XIcon />
          </button>
        </div>

        {/* Body */}
        <div className="adm-slideover-body">
          {/* Row: title + type */}
          <div className="adm-form-grid2">
            <div>
              <label className="adm-label">
                Job Title <span className="adm-required">*</span>
              </label>
              <input
                className="input"
                placeholder="Senior Full-Stack Developer"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
              />
            </div>
            <div>
              <label className="adm-label">Employment Type</label>
              <select
                className="input"
                value={form.type}
                onChange={(e) => set("type", e.target.value)}
                style={{ cursor: "pointer" }}
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row: company + location */}
          <div className="adm-form-grid2">
            <div>
              <label className="adm-label">
                Company <span className="adm-required">*</span>
              </label>
              <input
                className="input"
                placeholder="TechCorp Inc."
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
              />
            </div>
            <div>
              <label className="adm-label">Location</label>
              <input
                className="input"
                placeholder="San Francisco, CA  or  Remote"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
              />
            </div>
          </div>

          {/* Row: period + link */}
          <div className="adm-form-grid2">
            <div>
              <label className="adm-label">
                Period <span className="adm-required">*</span>
              </label>
              <input
                className="input"
                placeholder="2022 – Present"
                value={form.period}
                onChange={(e) => set("period", e.target.value)}
              />
            </div>
            <div>
              <label className="adm-label">
                Company URL <span className="adm-hint">optional</span>
              </label>
              <input
                className="input"
                type="url"
                placeholder="https://company.com"
                value={form.link ?? ""}
                onChange={(e) => set("link", e.target.value || null)}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="adm-label">
              Description
              <span className="adm-hint">1–3 sentences shown on the card</span>
            </label>
            <textarea
              className="input"
              rows={4}
              placeholder="Describe your role, responsibilities, and impact…"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              style={{ resize: "vertical" }}
            />
          </div>

          {/* Achievements */}
          <AchievementList
            values={form.achievements}
            onChange={(v) => set("achievements", v)}
          />

          {/* Technologies */}
          <TagInput
            label="Technologies"
            hint="shown as pills"
            values={form.technologies}
            onChange={(v) => set("technologies", v)}
            placeholder="React, Node.js, PostgreSQL…"
          />
        </div>

        {/* Footer */}
        <div className="adm-slideover-footer">
          <button
            className="btn btn-secondary"
            onClick={onClose}
            style={{ fontSize: 13 }}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={() => onSave(form)}
            disabled={!valid || saving}
            style={{ fontSize: 13, opacity: saving ? 0.7 : 1, minWidth: 120 }}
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
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Confirm dialog
// ─────────────────────────────────────────────────────────────────────────────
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
    <div className="adm-overlay" onClick={onNo}>
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
        <p
          style={{
            fontSize: 14,
            color: "var(--text-secondary)",
            marginBottom: 24,
            lineHeight: 1.65,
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
            className="adm-delete-btn"
            style={{ flex: 1 }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Experience list card
// ─────────────────────────────────────────────────────────────────────────────
function ExpListCard({
  exp,
  onEdit,
  onDelete,
}: {
  exp: Experience;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [hov, setHov] = useState(false);
  const typeColor = TYPE_COLORS[exp.type] ?? TYPE_COLORS["Full-time"];

  return (
    <div
      className="adm-exp-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        borderColor: hov ? "var(--accent-primary)" : "var(--border-default)",
      }}
    >
      {/* Left accent bar */}
      <div className="adm-exp-accent" style={{ background: typeColor }} />

      {/* Company avatar */}
      <div
        className="adm-exp-avatar"
        style={{
          background: `linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))`,
        }}
      >
        {exp.company.charAt(0)}
      </div>

      {/* Main content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="adm-exp-top">
          <div>
            <h3 className="adm-exp-title">{exp.title}</h3>
            <div className="adm-exp-sub">
              <span
                style={{ color: "var(--accent-primary-h)", fontWeight: 600 }}
              >
                {exp.company}
              </span>
              {exp.location && (
                <>
                  <span style={{ color: "var(--text-faint)" }}>·</span>
                  <span>{exp.location}</span>
                </>
              )}
            </div>
          </div>
          <div className="adm-exp-meta-right">
            <span className="adm-exp-period">{exp.period}</span>
            <span
              className="adm-type-pill"
              style={{
                color: typeColor,
                borderColor: `${typeColor}40`,
                background: `${typeColor}12`,
              }}
            >
              {exp.type}
            </span>
          </div>
        </div>

        {exp.description && (
          <p className="adm-exp-desc">
            {exp.description.slice(0, 140)}
            {exp.description.length > 140 ? "…" : ""}
          </p>
        )}

        {/* Tech tags */}
        {exp.technologies.length > 0 && (
          <div className="adm-exp-tech-row">
            {exp.technologies.slice(0, 6).map((t) => (
              <span key={t} className="adm-exp-tech">
                {t}
              </span>
            ))}
            {exp.technologies.length > 6 && (
              <span
                className="adm-exp-tech"
                style={{ color: "var(--text-faint)" }}
              >
                +{exp.technologies.length - 6}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="adm-exp-actions" style={{ opacity: hov ? 1 : 0 }}>
        <button onClick={onEdit} className="adm-icon-btn" title="Edit">
          <EditIcon />
        </button>
        <button
          onClick={onDelete}
          className="adm-icon-btn adm-icon-btn--danger"
          title="Delete"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminExperience() {
  const { t: toast, show } = useToast();
  const { data: experiences = [], isLoading } = useExperiences();
  const createExp = useCreateExperience();
  const updateExp = useUpdateExperience();
  const deleteExp = useDeleteExperience();

  const [form, setForm] = useState<FormData | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [delId, setDelId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
  };
  const openEdit = (exp: Experience) => {
    setEditId(exp.id);
    setForm({
      title: exp.title,
      company: exp.company,
      location: exp.location,
      period: exp.period,
      type: exp.type,
      description: exp.description,
      achievements: [...exp.achievements],
      technologies: [...exp.technologies],
      link: exp.link,
    });
  };

  const handleSave = async (data: FormData) => {
    setSaving(true);
    try {
      if (editId !== null) {
        await updateExp.mutateAsync({ id: editId, data });
        show("Experience updated");
      } else {
        await createExp.mutateAsync(data);
        show("Experience added");
      }
      setForm(null);
    } catch {
      show("Failed to save", false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (delId === null) return;
    try {
      await deleteExp.mutateAsync(delId);
      show("Experience deleted");
    } catch {
      show("Failed to delete", false);
    } finally {
      setDelId(null);
    }
  };

  const delTarget = experiences.find((e) => e.id === delId);

  return (
    <>
      <style>{ADMIN_EXP_CSS}</style>

      {/* Toast */}
      {toast && (
        <div
          className={`adm-toast ${toast.ok ? "adm-toast--ok" : "adm-toast--err"}`}
        >
          {toast.ok ? <CheckIcon /> : <AlertIcon />}
          {toast.msg}
        </div>
      )}

      {/* Form slide-over */}
      {form && (
        <ExperienceForm
          initial={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
          saving={saving}
        />
      )}

      {/* Delete confirm */}
      {delId !== null && (
        <Confirm
          message={`Delete "${delTarget?.title}" at ${delTarget?.company}? This cannot be undone.`}
          onYes={handleDelete}
          onNo={() => setDelId(null)}
        />
      )}

      {/* Page */}
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {/* Header */}
        <div className="adm-page-header">
          <div>
            <h1 className="adm-page-title">Experience</h1>
            <p className="adm-page-sub">
              Manage your work history — shown in the public timeline.
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={openCreate}
            style={{ fontSize: 13, gap: 8 }}
          >
            <PlusIcon /> Add Position
          </button>
        </div>

        {/* Empty state */}
        {!isLoading && experiences.length === 0 && (
          <div className="adm-empty">
            <div className="adm-empty-icon">
              <BriefcaseIcon />
            </div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--text-primary)",
                marginBottom: 8,
              }}
            >
              No experience yet
            </h3>
            <p
              style={{
                fontSize: 14,
                color: "var(--text-muted)",
                marginBottom: 20,
              }}
            >
              Add your first work experience to show it on your portfolio.
            </p>
            <button
              className="btn btn-primary"
              onClick={openCreate}
              style={{ fontSize: 13 }}
            >
              <PlusIcon /> Add your first position
            </button>
          </div>
        )}

        {/* Skeleton */}
        {isLoading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="adm-exp-card"
                style={{
                  height: 110,
                  overflow: "hidden",
                  borderColor: "var(--border-default)",
                }}
              >
                <div
                  className="sk-block"
                  style={{
                    position: "absolute",
                    inset: 0,
                    animationDelay: `${i * 100}ms`,
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* List */}
        {!isLoading && experiences.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {experiences.map((exp) => (
              <ExpListCard
                key={exp.id}
                exp={exp}
                onEdit={() => openEdit(exp)}
                onDelete={() => setDelId(exp.id)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────────────────────────────────────
const ADMIN_EXP_CSS = `
/* Toast */
.adm-toast {
  position: fixed; top: 80px; right: 24px; z-index: 400;
  padding: 11px 18px; border-radius: var(--radius-lg);
  font-size: 13px; font-weight: 500; box-shadow: var(--shadow-lg);
  animation: fade-up 0.3s ease both;
  display: flex; align-items: center; gap: 8px;
}
.adm-toast--ok  { background: rgba(34,197,94,0.12);  border: 1px solid rgba(34,197,94,0.28);  color: #22c55e; }
.adm-toast--err { background: rgba(239,68,68,0.12);  border: 1px solid rgba(239,68,68,0.28);  color: #ef4444; }

/* Overlay & slide-over */
.adm-overlay {
  position: fixed; inset: 0; z-index: 200;
  background: rgba(0,0,0,0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex; align-items: stretch; justify-content: flex-end;
}
.adm-slideover {
  width: min(560px, 100vw);
  background: var(--bg-card);
  border-left: 1px solid var(--border-default);
  display: flex; flex-direction: column;
  animation: slideover-in 0.28s cubic-bezier(0.4,0,0.2,1) both;
  overflow: hidden;
}
@keyframes slideover-in {
  from { transform: translateX(100%); opacity: 0.4; }
  to   { transform: translateX(0);    opacity: 1; }
}
.adm-slideover-header {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 24px 24px 20px;
  border-bottom: 1px solid var(--border-default);
  flex-shrink: 0;
}
.adm-slideover-title { font-size: 17px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; }
.adm-slideover-body {
  flex: 1; overflow-y: auto; padding: 24px;
  display: flex; flex-direction: column; gap: 20px;
}
.adm-slideover-footer {
  padding: 16px 24px;
  border-top: 1px solid var(--border-default);
  display: flex; gap: 10px; justify-content: flex-end;
  flex-shrink: 0;
}
.adm-close-btn {
  width: 34px; height: 34px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms; flex-shrink: 0;
}
.adm-close-btn:hover { color: var(--text-primary); border-color: var(--border-strong); }

/* Confirm modal (centered) */
.adm-modal {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  padding: 28px 24px;
  width: min(360px, calc(100vw - 32px));
  box-shadow: var(--shadow-lg);
  animation: fade-up 0.22s ease both;
  align-self: center; margin: auto;
}

/* Form helpers */
.adm-form-grid2 {
  display: grid; grid-template-columns: 1fr 1fr; gap: 14px;
}
@media (max-width: 500px) { .adm-form-grid2 { grid-template-columns: 1fr; } }

.adm-label {
  display: flex; align-items: baseline; gap: 6px;
  font-size: 13px; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px;
}
.adm-hint { font-size: 11px; color: var(--text-faint); font-weight: 400; }
.adm-required { color: #ef4444; font-size: 13px; }

/* Tag input */
.adm-tag {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 12px; font-weight: 500; padding: 4px 10px;
  border-radius: var(--radius-md);
  background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20);
  color: var(--accent-primary-h);
}
.adm-tag-x {
  background: none; border: none; cursor: pointer; color: inherit;
  font-size: 15px; line-height: 1; padding: 0; opacity: 0.6;
  transition: opacity 150ms;
}
.adm-tag-x:hover { opacity: 1; }

/* Achievement row */
.adm-achievement-row {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 12px;
  background: var(--bg-surface); border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
}
.adm-achievement-dot {
  width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
}

/* Delete button */
.adm-delete-btn {
  padding: 10px; border-radius: var(--radius-md); font-size: 13px; font-weight: 500;
  background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25);
  color: #ef4444; cursor: pointer; font-family: var(--font-sans);
  transition: background 150ms;
}
.adm-delete-btn:hover { background: rgba(239,68,68,0.18); }

/* Page header */
.adm-page-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  flex-wrap: wrap; gap: 12px; margin-bottom: 28px;
}
.adm-page-title { font-size: 22px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; }
.adm-page-sub   { font-size: 13px; color: var(--text-muted); margin-top: 4px; }

/* Empty state */
.adm-empty {
  background: var(--bg-card); border: 1px dashed var(--border-strong);
  border-radius: var(--radius-xl); padding: 56px 24px; text-align: center;
}
.adm-empty-icon {
  width: 52px; height: 52px; border-radius: var(--radius-lg); margin: 0 auto 16px;
  background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20);
  display: flex; align-items: center; justify-content: center; color: var(--accent-primary-h);
}

/* Experience list card */
.adm-exp-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  padding: 18px 20px;
  display: flex; align-items: flex-start; gap: 16px;
  position: relative; overflow: hidden;
  transition: border-color 200ms, box-shadow 200ms;
}
.adm-exp-card:hover { box-shadow: var(--shadow-md); }
@media (max-width: 600px) { .adm-exp-card { padding: 14px 14px; gap: 12px; } }

.adm-exp-accent {
  position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
}
.adm-exp-avatar {
  width: 44px; height: 44px; border-radius: var(--radius-lg); flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 18px; font-weight: 800; color: #fff; letter-spacing: -0.02em;
}
.adm-exp-top {
  display: flex; justify-content: space-between; align-items: flex-start;
  flex-wrap: wrap; gap: 8px; margin-bottom: 6px;
}
.adm-exp-title { font-size: 15px; font-weight: 600; color: var(--text-primary); letter-spacing: -0.01em; }
.adm-exp-sub   { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-muted); margin-top: 2px; flex-wrap: wrap; }
.adm-exp-meta-right { display: flex; flex-direction: column; align-items: flex-end; gap: 5px; flex-shrink: 0; }
.adm-exp-period { font-size: 12px; color: var(--text-muted); background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: var(--radius-sm); padding: 2px 9px; white-space: nowrap; }
.adm-type-pill  { font-size: 11px; font-weight: 600; border-radius: 99px; padding: 2px 9px; white-space: nowrap; }
.adm-exp-desc   { font-size: 13px; color: var(--text-muted); line-height: 1.6; margin-bottom: 10px; }
.adm-exp-tech-row { display: flex; flex-wrap: wrap; gap: 6px; }
.adm-exp-tech   { font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: var(--radius-md); background: var(--bg-surface); border: 1px solid var(--border-default); color: var(--text-muted); }

/* Actions (fade in on hover) */
.adm-exp-actions {
  display: flex; flex-direction: column; gap: 6px; flex-shrink: 0;
  transition: opacity 200ms;
}
.adm-icon-btn {
  width: 32px; height: 32px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms;
}
.adm-icon-btn:hover { color: var(--text-primary); border-color: var(--border-strong); background: var(--bg-elevated); }
.adm-icon-btn--danger:hover { color: #ef4444; border-color: rgba(239,68,68,0.3); background: rgba(239,68,68,0.08); }

/* Skeleton */
.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: sk-shimmer 1.4s ease-in-out infinite;
}
@keyframes sk-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`;

/* ── Icons ── */
function XIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg
      width="15"
      height="15"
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
function EditIcon() {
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
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
function TrashIcon() {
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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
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
function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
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
      width="14"
      height="14"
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
function BriefcaseIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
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
