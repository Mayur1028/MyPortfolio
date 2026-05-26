// src/components/sections/Contact.tsx
// Public-facing contact section — matches design tokens from index.css

import { useState } from "react";
import { messagesApi } from "../../services/api";
import type { CreateMessageInput } from "../../types";
import { useProfile } from "../../hooks/useProfile";

const SUBJECTS = [
  { value: "project", label: "Project Inquiry" },
  { value: "freelance", label: "Freelance Work" },
  { value: "collaboration", label: "Collaboration" },
  { value: "product", label: "Product Question" },
  { value: "other", label: "Other" },
];

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const EMPTY: FormState = { name: "", email: "", subject: "", message: "" };

export default function Contact() {
  const { data: profile } = useProfile();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  function set(key: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key])
      setErrors((e) => {
        const n = { ...e };
        delete n[key];
        return n;
      });
  }

  function validate(): boolean {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Invalid email";
    if (!form.subject) e.subject = "Please select a subject";
    if (!form.message.trim()) e.message = "Message is required";
    else if (form.message.trim().length < 20)
      e.message = "Message must be at least 20 characters";
    setErrors(e);
    console.log("VALIDATION ERRORS:", e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    console.log("FORM SUBMIT TRIGGERED");
    if (!validate()) return;
    setStatus("sending");
    try {
      await messagesApi.send(form as CreateMessageInput);
      setStatus("sent");
      setForm(EMPTY);
    } catch {
      setStatus("error");
    }
  }

  const contactItems = [
    {
      icon: <MailIcon />,
      label: "Email",
      value: profile?.email ?? "hello@johndoe.dev",
      href: `mailto:${profile?.email ?? "hello@johndoe.dev"}`,
      color: "var(--accent-primary)",
    },
    ...(profile?.phone
      ? [
          {
            icon: <PhoneIcon />,
            label: "Phone",
            value: profile.phone,
            href: `tel:${profile.phone}`,
            color: "#06b6d4",
          },
        ]
      : []),
    {
      icon: <MapPinIcon />,
      label: "Location",
      value: profile?.location ?? "San Francisco, CA",
      href: null,
      color: "#a855f7",
    },
    {
      icon: <ClockIcon />,
      label: "Availability",
      value: profile?.availability ?? "Mon – Fri, 9am – 6pm PST",
      href: null,
      color: "#f59e0b",
    },
  ];

  const socials = [
    { icon: <GitHubIcon />, href: profile?.githubUrl, label: "GitHub" },
    { icon: <LinkedInIcon />, href: profile?.linkedinUrl, label: "LinkedIn" },
    { icon: <TwitterIcon />, href: profile?.twitterUrl, label: "Twitter" },
  ].filter((s) => s.href);

  return (
    <>
      <style>{CSS}</style>
      <section id="contact" className="contact-section">
        <div className="contact-main">
          {/* Section header */}
          <div className="contact-header">
            <div className="section-label">Get in Touch</div>
            <h2 className="section-heading" style={{ marginTop: 16 }}>
              Let's work <span className="gradient-text">together</span>
            </h2>
            <p className="contact-subtitle">
              Have a project in mind? I'd love to hear about it. Send me a
              message and let's create something amazing.
            </p>
          </div>

          {/* Two-column layout */}
          <div className="contact-body">
            {/* Left — info */}
            <div className="contact-info-col">
              <h3 className="contact-info-title">Contact Information</h3>
              <div className="contact-items">
                {contactItems.map((item) => (
                  <div key={item.label} className="contact-item">
                    <div
                      className="contact-item-icon"
                      style={
                        { "--icon-color": item.color } as React.CSSProperties
                      }
                    >
                      {item.icon}
                    </div>
                    <div>
                      <p className="contact-item-label">{item.label}</p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="contact-item-value contact-item-link"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="contact-item-value">{item.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {socials.length > 0 && (
                <div className="contact-socials">
                  <p
                    className="contact-info-title"
                    style={{ fontSize: 16, marginBottom: 12 }}
                  >
                    Follow Me
                  </p>
                  <div className="contact-social-icons">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-social-btn"
                        title={s.label}
                      >
                        {s.icon}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {profile?.isAvailable && (
                <div className="contact-available-card">
                  <span className="contact-available-dot" />
                  <div>
                    <p className="contact-available-title">
                      Available for new projects
                    </p>
                    <p className="contact-available-sub">
                      Currently accepting new clients. Let's discuss your
                      project!
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right — form */}
            <div className="contact-form-card">
              <h3 className="contact-info-title" style={{ marginBottom: 24 }}>
                Send a Message
              </h3>

              {status === "sent" ? (
                <div className="contact-success">
                  <div className="contact-success-icon">✓</div>
                  <h4>Message sent!</h4>
                  <p>
                    Thanks for reaching out. I'll get back to you within 24
                    hours.
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => setStatus("idle")}
                  >
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="contact-form-row">
                    <div className="contact-field">
                      <label className="contact-label">Your Name</label>
                      <input
                        className={`input${errors.name ? " contact-input-error" : ""}`}
                        placeholder="John Smith"
                        value={form.name}
                        onChange={(e) => set("name", e.target.value)}
                      />
                      {errors.name && (
                        <p className="contact-error">{errors.name}</p>
                      )}
                    </div>
                    <div className="contact-field">
                      <label className="contact-label">Email Address</label>
                      <input
                        className={`input${errors.email ? " contact-input-error" : ""}`}
                        type="email"
                        placeholder="john@example.com"
                        value={form.email}
                        onChange={(e) => set("email", e.target.value)}
                      />
                      {errors.email && (
                        <p className="contact-error">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="contact-field">
                    <label className="contact-label">Subject</label>
                    <select
                      className={`input contact-select${errors.subject ? " contact-input-error" : ""}`}
                      value={form.subject}
                      onChange={(e) => set("subject", e.target.value)}
                    >
                      <option value="">Select a subject</option>
                      {SUBJECTS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    {errors.subject && (
                      <p className="contact-error">{errors.subject}</p>
                    )}
                  </div>

                  <div className="contact-field">
                    <label className="contact-label">Message</label>
                    <textarea
                      className={`input contact-textarea${errors.message ? " contact-input-error" : ""}`}
                      placeholder="Tell me about your project..."
                      value={form.message}
                      onChange={(e) => set("message", e.target.value)}
                    />
                    {errors.message && (
                      <p className="contact-error">{errors.message}</p>
                    )}
                  </div>

                  {status === "error" && (
                    <p className="contact-error" style={{ marginBottom: 12 }}>
                      Something went wrong. Please try again.
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary contact-submit-btn"
                    disabled={status === "sending"}
                  >
                    {status === "sending" ? (
                      <>
                        <SpinnerIcon /> Sending…
                      </>
                    ) : (
                      <>
                        <SendIcon /> Send Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── CSS ────────────────────────────────────────────────────────
const CSS = `
.contact-section {
  margin: 0 auto;
}

.contact-main {
  padding: 100px 5% 80px;
  max-width: 1280px;
  margin: 0 auto;
}

.contact-header {
  text-align: center;
  margin-bottom: 64px;
}

.contact-subtitle {
  font-size: 16px;
  color: var(--text-muted);
  max-width: 520px;
  margin: 16px auto 0;
  line-height: 1.7;
}

.contact-body {
  display: grid;
  grid-template-columns: 1fr 1.6fr;
  gap: 32px;
  align-items: start;
}

@media (max-width: 900px) {
  .contact-body { grid-template-columns: 1fr; }
}

/* ── Info column ── */
.contact-info-col {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.contact-info-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.01em;
}

.contact-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contact-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.contact-item-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--icon-color) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--icon-color) 22%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--icon-color);
  flex-shrink: 0;
}

.contact-item-label {
  font-size: 12px;
  color: var(--text-faint);
  margin-bottom: 2px;
}

.contact-item-value {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
}

.contact-item-link {
  color: var(--accent-cyan);
  transition: color var(--transition-fast);
}
.contact-item-link:hover { color: var(--accent-cyan-h); }

/* ── Socials ── */
.contact-social-icons {
  display: flex;
  gap: 10px;
}

.contact-social-btn {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-default);
  background: var(--bg-surface);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}
.contact-social-btn:hover {
  background: var(--bg-elevated);
  border-color: var(--border-strong);
  color: var(--text-primary);
  transform: translateY(-2px);
}

/* ── Available card ── */
.contact-available-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: rgba(34, 197, 94, 0.06);
  border: 1px solid rgba(34, 197, 94, 0.18);
  border-radius: var(--radius-lg);
}

.contact-available-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 8px rgba(34, 197, 94, 0.6);
  animation: pulse-dot 2s ease-in-out infinite;
  flex-shrink: 0;
  margin-top: 4px;
}

.contact-available-title {
  font-size: 14px;
  font-weight: 600;
  color: #22c55e;
  margin-bottom: 3px;
}
.contact-available-sub {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.5;
}

/* ── Form card ── */
.contact-form-card {
  background: var(--bg-page);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-2xl);
  padding: 32px;
  box-shadow: var(--shadow-md);
}

.contact-form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

@media (max-width: 600px) {
  .contact-form-row { grid-template-columns: 1fr; }
}

.contact-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.contact-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.contact-form-row .contact-field {
  margin-bottom: 0;
}

.contact-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
  padding-right: 36px;
  cursor: pointer;
}

.contact-textarea {
  min-height: 140px;
  resize: vertical;
  line-height: 1.6;
}

.contact-input-error {
  border-color: rgba(239,68,68,0.5) !important;
  box-shadow: 0 0 0 3px rgba(239,68,68,0.1) !important;
}

.contact-error {
  font-size: 11px;
  color: #ef4444;
  margin-top: 2px;
}

.contact-submit-btn {
  width: 100%;
  padding: 14px 22px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.contact-submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ── Success state ── */
.contact-success {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 48px 24px;
  text-align: center;
}

.contact-success-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(34, 197, 94, 0.12);
  border: 1px solid rgba(34, 197, 94, 0.25);
  color: #22c55e;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.contact-success h4 {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.contact-success p {
  font-size: 14px;
  color: var(--text-muted);
  max-width: 280px;
}

/* Spinner */
@keyframes contact-spin { to { transform: rotate(360deg); } }
.contact-spinner { animation: contact-spin 0.7s linear infinite; }
`;

// ─── Icons ───────────────────────────────────────────────────────
function MailIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M22 7l-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}
function PhoneIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.35 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.96a16 16 0 0 0 6.29 6.29l.89-.89a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
function MapPinIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function GitHubIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}
function LinkedInIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
function TwitterIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  );
}
function SendIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <svg
      className="contact-spinner"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  );
}
