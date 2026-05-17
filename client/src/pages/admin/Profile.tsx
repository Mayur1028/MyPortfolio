import { useState, useEffect, useRef } from "react";
import { useProfile, useUpdateProfile } from "../../hooks/useProfile";
import type { Profile } from "../../types";
import { uploadApi } from "../../services/api";

/* ── toast ──────────────────────────────────────────────────────── */
function useToast() {
  const [toast, setToast] = useState<{
    msg: string;
    type: "success" | "error";
  } | null>(null);
  const show = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };
  return { toast, show };
}

/* ── label ──────────────────────────────────────────────────────── */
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

/* ── char counter ───────────────────────────────────────────────── */
function CharCount({ value, max }: { value: string; max: number }) {
  const len = value.length;
  const pct = len / max;
  const color =
    pct > 0.95 ? "#ef4444" : pct > 0.8 ? "#f59e0b" : "var(--text-faint)";
  return (
    <div
      style={{
        fontSize: 11,
        color,
        textAlign: "right",
        marginTop: 4,
        fontVariantNumeric: "tabular-nums",
        transition: "color 200ms",
      }}
    >
      {len} / {max}
    </div>
  );
}

/* ── section card ───────────────────────────────────────────────── */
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
          padding: "20px 24px",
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
      <div style={{ padding: "24px" }}>{children}</div>
    </div>
  );
}

/* ── grid ───────────────────────────────────────────────────────── */
function Grid2({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: 16,
      }}
    >
      {children}
    </div>
  );
}

/* ── avatar preview ─────────────────────────────────────────────── */
function AvatarPreview({ url, name }: { url?: string | null; name?: string }) {
  const initials =
    (name ?? "")
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0] ?? "")
      .join("")
      .toUpperCase() || "?";

  return (
    <div
      style={{
        width: 96,
        height: 96,
        borderRadius: "50%",
        background:
          "linear-gradient(135deg, var(--accent-primary-20), var(--accent-cyan-15))",
        border: "2px solid var(--border-default)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        flexShrink: 0,
        boxShadow: "var(--shadow-md)",
      }}
    >
      {url ? (
        <img
          src={url}
          alt={name ?? "Avatar"}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <span
          style={{
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: "-0.04em",
            background:
              "linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          {initials}
        </span>
      )}
    </div>
  );
}

/* ── file upload button ─────────────────────────────────────── */
function FileUploadButton({
  label,
  accept,
  onUpload,
  uploading,
  currentUrl,
  hint,
}: {
  label: string;
  accept: string;
  onUpload: (file: File) => void;
  uploading: boolean;
  currentUrl?: string | null;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
          e.target.value = ""; // allow re-upload of same file
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 14px",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--border-default)",
          background: "var(--bg-surface)",
          color: uploading ? "var(--text-faint)" : "var(--text-secondary)",
          fontSize: 13,
          fontFamily: "var(--font-sans)",
          cursor: uploading ? "not-allowed" : "pointer",
          width: "100%",
          transition: "all 150ms",
        }}
        onMouseEnter={(e) => {
          if (!uploading)
            (e.currentTarget as HTMLElement).style.borderColor =
              "var(--accent-primary)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.borderColor =
            "var(--border-default)";
        }}
      >
        {uploading ? <SpinnerIcon /> : <UploadIcon />}
        <span style={{ flex: 1, textAlign: "left" }}>
          {uploading
            ? "Uploading…"
            : currentUrl
              ? `Replace ${label}`
              : `Upload ${label}`}
        </span>
        {currentUrl && !uploading && (
          <div style={{ display: "flex", gap: 8 }}>
            <a
              href={`${import.meta.env.VITE_API_URL || "http://localhost:4000/api"}/upload/resume/view`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{ color: "var(--accent-primary-h)", fontSize: 11 }}
            >
              View
            </a>
            <span style={{ color: "var(--border-strong)", fontSize: 11 }}>
              ·
            </span>
            <a
              href={currentUrl}
              download
              onClick={(e) => e.stopPropagation()}
              style={{ color: "var(--accent-primary-h)", fontSize: 11 }}
            >
              Download
            </a>
          </div>
        )}
      </button>
      {hint && (
        <p style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 4 }}>
          {hint}
        </p>
      )}
    </div>
  );
}

/* ── toggle ─────────────────────────────────────────────────────── */
function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: 0,
        fontFamily: "var(--font-sans)",
      }}
      aria-pressed={checked}
    >
      <div
        style={{
          width: 44,
          height: 24,
          borderRadius: 99,
          background: checked ? "var(--accent-primary)" : "var(--bg-elevated)",
          border: `1px solid ${checked ? "var(--accent-primary)" : "var(--border-strong)"}`,
          position: "relative",
          transition: "background 200ms, border-color 200ms",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 2,
            left: checked ? 22 : 2,
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
            transition: "left 200ms cubic-bezier(0.34,1.56,0.64,1)",
          }}
        />
      </div>
      <span
        style={{
          fontSize: 14,
          color: checked ? "var(--accent-primary-h)" : "var(--text-muted)",
          fontWeight: 500,
        }}
      >
        {label}
      </span>
    </button>
  );
}

/* ── highlight card editor ──────────────────────────────────────── */
type Highlight = { icon: string; title: string; desc: string };

function HighlightsEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [items, setItems] = useState<Highlight[]>(() => {
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        setItems(parsed);
      }
    } catch {
      setItems([]);
    }
  }, [value]);

  // Sync outward when items change
  const update = (next: Highlight[]) => {
    setItems(next);
    onChange(JSON.stringify(next));
  };

  const setItem = (i: number, key: keyof Highlight, val: string) => {
    const next = items.map((h, idx) => (idx === i ? { ...h, [key]: val } : h));
    update(next);
  };

  const add = () => {
    if (items.length >= 4) return;
    update([
      ...items,
      { icon: "✨", title: "New Highlight", desc: "Short description here." },
    ]);
  };

  const remove = (i: number) => update(items.filter((_, idx) => idx !== i));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {items.map((h, i) => (
        <div
          key={i}
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-lg)",
            padding: "16px",
            display: "grid",
            gridTemplateColumns: "52px 1fr 1fr auto",
            gap: 10,
            alignItems: "start",
          }}
        >
          {/* Icon */}
          <div>
            <Label hint="emoji">Icon</Label>
            <input
              className="input"
              value={h.icon}
              maxLength={4}
              onChange={(e) => setItem(i, "icon", e.target.value)}
              style={{ textAlign: "center", fontSize: 20, padding: "6px 4px" }}
            />
          </div>
          {/* Title */}
          <div>
            <Label>Title</Label>
            <input
              className="input"
              value={h.title}
              maxLength={32}
              onChange={(e) => setItem(i, "title", e.target.value)}
              placeholder="Problem Solver"
            />
          </div>
          {/* Desc */}
          <div>
            <Label hint="≤ 100 chars">Description</Label>
            <input
              className="input"
              value={h.desc}
              maxLength={100}
              onChange={(e) => setItem(i, "desc", e.target.value)}
              placeholder="One-line description…"
            />
            <CharCount value={h.desc} max={100} />
          </div>
          {/* Remove */}
          <button
            type="button"
            onClick={() => remove(i)}
            style={{
              marginTop: 22,
              width: 32,
              height: 32,
              borderRadius: "var(--radius-md)",
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.18)",
              color: "#ef4444",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
            aria-label="Remove highlight"
          >
            <TrashIcon />
          </button>
        </div>
      ))}

      {items.length < 4 && (
        <button
          type="button"
          onClick={add}
          style={{
            padding: "10px",
            borderRadius: "var(--radius-md)",
            border: "1px dashed var(--border-strong)",
            background: "transparent",
            color: "var(--text-muted)",
            fontSize: 13,
            fontFamily: "var(--font-sans)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            transition: "all 150ms",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor =
              "var(--accent-primary)";
            (e.currentTarget as HTMLElement).style.color =
              "var(--accent-primary-h)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor =
              "var(--border-strong)";
            (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
          }}
        >
          <PlusIcon /> Add highlight card ({items.length}/4)
        </button>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════════ */
export default function AdminProfile() {
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const { toast, show } = useToast();

  const [form, setForm] = useState<Partial<Profile>>({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const handleAvatarUpload = async (file: File) => {
    setUploadingAvatar(true);
    try {
      const res = await uploadApi.avatar(file);
      const url = res.data.data?.url ?? null;
      set("avatarUrl", url);
      show("Avatar uploaded!", "success");
    } catch {
      show("Avatar upload failed. Max 2MB, images only.", "error");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleResumeUpload = async (file: File) => {
    setUploadingResume(true);
    try {
      const res = await uploadApi.resume(file);
      const url = res.data.data?.url ?? null;
      set("resumeUrl", url);
      show("Resume uploaded!", "success");
    } catch {
      show("Resume upload failed. Max 5MB, PDF only.", "error");
    } finally {
      setUploadingResume(false);
    }
  };
  const initialRef = useRef<Partial<Profile>>({});

  useEffect(() => {
    if (profile && Object.keys(form).length === 0) {
      const snapshot = { ...profile };
      setForm(snapshot);
      initialRef.current = snapshot;
    }
  }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile.mutateAsync(form);
      show("Profile saved successfully!", "success");
      setDirty(false);
      initialRef.current = { ...form };
    } catch {
      show("Failed to save profile. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setForm({ ...initialRef.current });
    setDirty(false);
  };

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              height: 180,
              borderRadius: "var(--radius-xl)",
              background:
                "linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%)",
              backgroundSize: "200% 100%",
              animation: "shimmer 1.4s ease-in-out infinite",
            }}
          />
        ))}
        <style>{`@keyframes shimmer { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }`}</style>
      </div>
    );
  }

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
            Profile
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>
            Your public-facing information across all portfolio sections.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {dirty && (
            <button
              className="btn btn-secondary"
              style={{ fontSize: 13 }}
              onClick={handleReset}
            >
              Discard
            </button>
          )}
          <button
            className="btn btn-primary"
            style={{
              fontSize: 13,
              opacity: saving ? 0.7 : 1,
              cursor: saving ? "not-allowed" : "pointer",
            }}
            onClick={handleSave}
            disabled={saving || !dirty}
          >
            {saving ? (
              <>
                <SpinnerIcon /> Saving…
              </>
            ) : (
              <>
                <SaveIcon /> Save Changes
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── 1. Identity ─────────────────────────────────── */}
      <SectionCard
        title="Identity"
        subtitle="Name, avatar, and title shown in the Hero section"
        icon={<UserIcon />}
      >
        <div
          style={{
            display: "flex",
            gap: 24,
            flexWrap: "wrap",
            alignItems: "flex-start",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <AvatarPreview url={form.avatarUrl} name={form.name} />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                width: "100%",
              }}
            >
              <FileUploadButton
                label="Avatar"
                accept="image/*"
                onUpload={handleAvatarUpload}
                uploading={uploadingAvatar}
                currentUrl={form.avatarUrl}
                hint="JPG, PNG, WebP — max 2MB. Auto-cropped to 400×400."
              />
              <FileUploadButton
                label="Resume"
                accept=".pdf,application/pdf"
                onUpload={handleResumeUpload}
                uploading={uploadingResume}
                currentUrl={form.resumeUrl}
                hint="PDF only — max 5MB."
              />
            </div>
          </div>
          <div
            style={{
              flex: 1,
              minWidth: 220,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div>
              <Label htmlFor="name">Full Name</Label>
              <input
                id="name"
                className="input"
                placeholder="Jane Smith"
                value={form.name ?? ""}
                onChange={(e) => set("name", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="title">Professional Title</Label>
              <input
                id="title"
                className="input"
                placeholder="Full-Stack Developer & Freelancer"
                value={form.title ?? ""}
                onChange={(e) => set("title", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <input
                id="location"
                className="input"
                placeholder="San Francisco, CA"
                value={form.location ?? ""}
                onChange={(e) => set("location", e.target.value)}
              />
            </div>
            <div>
              <Toggle
                checked={form.isAvailable ?? true}
                onChange={(v) => set("isAvailable", v)}
                label={
                  form.isAvailable
                    ? "Currently available for work"
                    : "Not available right now"
                }
              />
            </div>
            {form.isAvailable && (
              <div>
                <Label htmlFor="availability">Availability hours</Label>
                <input
                  id="availability"
                  className="input"
                  placeholder="Mon – Fri, 9am – 6pm PST"
                  value={form.availability ?? ""}
                  onChange={(e) => set("availability", e.target.value)}
                />
              </div>
            )}
          </div>
        </div>
      </SectionCard>

      {/* ── 2. Bio fields ────────────────────────────────── */}
      <SectionCard
        title="Bio"
        subtitle="Two separate bios — one short for Hero, one narrative for About"
        icon={<FileTextIcon />}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Hero bio */}
          <div>
            <Label
              htmlFor="heroBio"
              hint="≤ 160 chars — punchy one-liner under your name/title in Hero"
            >
              Hero Bio
            </Label>
            <input
              id="heroBio"
              className="input"
              placeholder="I turn ideas into products people actually want to use."
              value={(form as any).heroBio ?? ""}
              maxLength={160}
              onChange={(e) => set("heroBio" as any, e.target.value)}
            />
            <CharCount value={(form as any).heroBio ?? ""} max={160} />
            <p
              style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 4 }}
            >
              Shown directly under your name and title in the Hero section. Keep
              it punchy — one strong sentence.
            </p>
          </div>

          <div style={{ height: 1, background: "var(--border-subtle)" }} />

          {/* About bio */}
          <div>
            <Label
              htmlFor="aboutBio"
              hint="≤ 600 chars — supports line breaks (Enter key)"
            >
              About Bio
            </Label>
            <textarea
              id="aboutBio"
              className="input"
              rows={6}
              placeholder={`Write 2–3 paragraphs about yourself…\n\nWhere you're based, what you love building, your background.\n\nAdd a personal touch — your why.`}
              value={(form as any).aboutBio ?? ""}
              maxLength={600}
              onChange={(e) => set("aboutBio" as any, e.target.value)}
              style={{ resize: "vertical" }}
            />
            <CharCount value={(form as any).aboutBio ?? ""} max={600} />
            <p
              style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 4 }}
            >
              Shown in the About section. Use Enter/line-breaks to separate
              paragraphs. Max 600 chars (~3 short paragraphs).
            </p>
          </div>

          <div style={{ height: 1, background: "var(--border-subtle)" }} />

          {/* Services text */}
          <div>
            <Label
              htmlFor="servicesText"
              hint="≤ 120 chars — availability/offering one-liner"
            >
              Services / Availability Line
            </Label>
            <input
              id="servicesText"
              className="input"
              placeholder="Open to freelance, full-time & long-term collaborations"
              value={(form as any).servicesText ?? ""}
              maxLength={120}
              onChange={(e) => set("servicesText" as any, e.target.value)}
            />
            <CharCount value={(form as any).servicesText ?? ""} max={120} />
            <p
              style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 4 }}
            >
              Shown as a pill/badge in the About section. What kinds of work are
              you looking for?
            </p>
          </div>
        </div>
      </SectionCard>

      {/* ── 3. About Highlights ──────────────────────────── */}
      <SectionCard
        title="About Highlights"
        subtitle="Up to 4 cards shown in the About section (emoji + title + one-liner)"
        icon={<SparklesIcon />}
      >
        <HighlightsEditor
          value={(form as any).aboutHighlights ?? "[]"}
          onChange={(v) => set("aboutHighlights" as any, v)}
        />
      </SectionCard>

      {/* ── 4. Contact ───────────────────────────────────── */}
      <SectionCard
        title="Contact"
        subtitle="Shown in the Contact section and footer"
        icon={<MailIcon />}
      >
        <Grid2>
          <div>
            <Label htmlFor="email">Email</Label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="hello@yoursite.dev"
              value={form.email ?? ""}
              onChange={(e) => set("email", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="phone">Phone (optional)</Label>
            <input
              id="phone"
              className="input"
              placeholder="+1 (555) 123-4567"
              value={form.phone ?? ""}
              onChange={(e) => set("phone", e.target.value || null)}
            />
          </div>
        </Grid2>
      </SectionCard>

      {/* ── 5. Hero Stats ────────────────────────────────── */}
      <SectionCard
        title="Hero Stats"
        subtitle="Counter numbers shown on the Hero section"
        icon={<BarChartIcon />}
      >
        <Grid2>
          {(
            [
              {
                key: "yearsExperience",
                label: "Years of Experience",
                placeholder: "5",
              },
              {
                key: "projectsCompleted",
                label: "Projects Completed",
                placeholder: "50",
              },
              {
                key: "happyClients",
                label: "Happy Clients",
                placeholder: "30",
              },
              {
                key: "productsSold",
                label: "Products Sold",
                placeholder: "200",
              },
            ] as const
          ).map(({ key, label, placeholder }) => (
            <div key={key}>
              <Label htmlFor={key}>{label}</Label>
              <input
                id={key}
                type="number"
                min={0}
                className="input"
                placeholder={placeholder}
                value={form[key] ?? ""}
                onChange={(e) =>
                  set(
                    key,
                    e.target.value === "" ? 0 : parseInt(e.target.value, 10),
                  )
                }
              />
            </div>
          ))}
        </Grid2>
      </SectionCard>

      {/* ── 6. Social links ──────────────────────────────── */}
      <SectionCard
        title="Social Links"
        subtitle="Shown in Hero, Footer, and Chatbot"
        icon={<LinkIcon />}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {(
            [
              {
                key: "githubUrl",
                label: "GitHub",
                placeholder: "https://github.com/username",
                icon: <GithubIcon />,
              },
              {
                key: "linkedinUrl",
                label: "LinkedIn",
                placeholder: "https://linkedin.com/in/username",
                icon: <LinkedinIcon />,
              },
              {
                key: "twitterUrl",
                label: "Twitter / X",
                placeholder: "https://twitter.com/username",
                icon: <TwitterIcon />,
              },
              {
                key: "websiteUrl",
                label: "Personal Website",
                placeholder: "https://yoursite.dev",
                icon: <GlobeIcon />,
              },
            ] as const
          ).map(({ key, label, placeholder, icon }) => (
            <div key={key}>
              <Label htmlFor={key}>{label}</Label>
              <div style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-faint)",
                    display: "flex",
                    pointerEvents: "none",
                  }}
                >
                  {icon}
                </span>
                <input
                  id={key}
                  type="url"
                  className="input"
                  placeholder={placeholder}
                  value={form[key] ?? ""}
                  onChange={(e) => set(key, e.target.value || null)}
                  style={{ paddingLeft: 38 }}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Sticky save bar */}
      {dirty && (
        <div
          style={{
            position: "sticky",
            bottom: 24,
            background: "var(--bg-card)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-xl)",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "var(--shadow-lg)",
            animation: "fade-up 0.3s ease both",
            zIndex: 20,
          }}
        >
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
            You have unsaved changes.
          </span>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="btn btn-secondary"
              style={{ fontSize: 13 }}
              onClick={handleReset}
            >
              Discard
            </button>
            <button
              className="btn btn-primary"
              style={{ fontSize: 13, opacity: saving ? 0.7 : 1 }}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <>
                  <SpinnerIcon /> Saving…
                </>
              ) : (
                <>
                  <SaveIcon /> Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Icons ──────────────────────────────────────────────────────── */
function UserIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}
function FileTextIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}
function SparklesIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}
function BarChartIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}
function LinkIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
function GithubIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}
function LinkedinIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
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
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 4l16 16M4 20L20 4" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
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
function TrashIcon() {
  return (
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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg
      width="13"
      height="13"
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
function UploadIcon() {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
