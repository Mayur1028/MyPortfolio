// src/pages/admin/Messages.tsx
// Admin messages inbox — view contact submissions, reply via email

import { useState } from "react";
import {
  useDeleteMessage,
  useMarkRead,
  useMessages,
} from "@/hooks/useMessages";
import type { Message } from "../../types";

// ─── Helpers ────────────────────────────────────────────────────
function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86_400_000);
  if (diffDays === 0)
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return d.toLocaleDateString("en-US", { weekday: "short" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDateFull(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "numeric",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_COLORS = [
  ["#4f46e5", "#818cf8"],
  ["#0ea5e9", "#38bdf8"],
  ["#a855f7", "#c084fc"],
  ["#f59e0b", "#fbbf24"],
  ["#22c55e", "#4ade80"],
  ["#ef4444", "#f87171"],
];
function getAvatarColor(name: string) {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

const SUBJECT_LABELS: Record<string, string> = {
  project: "Project Inquiry",
  freelance: "Freelance Work",
  collaboration: "Collaboration",
  product: "Product Question",
  other: "Other",
};

// ─── Types ───────────────────────────────────────────────────────
type FilterTab = "all" | "unread" | "starred";

// ─── Reply modal ─────────────────────────────────────────────────
function ReplyPanel({
  message,
  onClose,
}: {
  message: Message;
  onClose: () => void;
}) {
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  async function handleSend() {
    if (!body.trim()) return;
    setStatus("sending");
    try {
      // Call backend which sends email via nodemailer
      const res = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:4000/api"}/messages/${message.id}/reply`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("admin_token")}`,
          },
          body: JSON.stringify({ replyBody: body }),
        },
      );
      if (!res.ok) throw new Error("Failed");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  async function handleSaveDraft() {
    // Persist draft to localStorage keyed by message id
    localStorage.setItem(`draft_${message.id}`, body);
    alert("Draft saved locally.");
  }

  return (
    <div className="msg-reply-panel">
      <div className="msg-reply-header">
        <ReplyIcon /> <span>Quick Reply</span>
      </div>
      {status === "sent" ? (
        <div className="msg-reply-sent">
          <span>✓</span> Reply sent to <strong>{message.email}</strong>!
          <button
            className="msg-reply-again"
            onClick={() => {
              setStatus("idle");
              setBody("");
            }}
          >
            Send another
          </button>
        </div>
      ) : (
        <>
          <textarea
            className="msg-reply-textarea"
            placeholder={`Reply to ${message.name}…`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={status === "sending"}
          />
          {status === "error" && (
            <p style={{ fontSize: 12, color: "#ef4444", marginTop: 4 }}>
              Failed to send. Please try again.
            </p>
          )}
          <div className="msg-reply-actions">
            <button
              className="btn btn-secondary"
              style={{ fontSize: 13, padding: "8px 16px" }}
              onClick={handleSaveDraft}
            >
              Save Draft
            </button>
            <button
              className="btn btn-primary"
              style={{ fontSize: 13, padding: "8px 16px" }}
              onClick={handleSend}
              disabled={!body.trim() || status === "sending"}
            >
              {status === "sending" ? (
                <>
                  <SpinnerIcon /> Sending…
                </>
              ) : (
                <>
                  <SendIcon /> Send Reply
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Message detail panel ─────────────────────────────────────────
function MessageDetail({
  message,
  onDelete,
  onStar,
  starred,
}: {
  message: Message;
  onDelete: (id: number) => void;
  onStar: (id: number) => void;
  starred: boolean;
}) {
  const [colors] = useState(() => getAvatarColor(message.name));

  return (
    <div className="msg-detail">
      {/* Toolbar */}
      <div className="msg-detail-toolbar">
        <button
          className={`msg-tool-btn${starred ? " msg-tool-starred" : ""}`}
          title="Star"
          onClick={() => onStar(message.id)}
        >
          <StarIcon filled={starred} />
        </button>
        <button className="msg-tool-btn" title="Archive">
          <ArchiveIcon />
        </button>
        <button
          className="msg-tool-btn msg-tool-danger"
          title="Delete"
          onClick={() => onDelete(message.id)}
        >
          <TrashIcon />
        </button>
      </div>

      {/* Subject */}
      <h2 className="msg-detail-subject">
        {SUBJECT_LABELS[message.subject] ?? message.subject} —{" "}
        {message.name.split(" ")[0]}
      </h2>

      {/* Sender row */}
      <div className="msg-detail-sender">
        <div
          className="msg-avatar"
          style={{
            background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
          }}
        >
          {getInitials(message.name)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="msg-detail-name">{message.name}</p>
          <p className="msg-detail-email">{message.email}</p>
        </div>
        <div className="msg-detail-time">
          <ClockIcon />
          {formatDateFull(message.createdAt)}
        </div>
      </div>

      <div className="msg-divider" />

      {/* Body */}
      <div className="msg-detail-body">
        {message.message
          .split("\n")
          .map((line, i) =>
            line.trim() ? <p key={i}>{line}</p> : <br key={i} />,
          )}
      </div>

      {/* Reply panel */}
      <ReplyPanel message={message} onClose={() => {}} />
    </div>
  );
}

// ─── Message list item ────────────────────────────────────────────
function MessageRow({
  message,
  active,
  starred,
  onClick,
}: {
  message: Message;
  active: boolean;
  starred: boolean;
  onClick: () => void;
}) {
  const [colors] = useState(() => getAvatarColor(message.name));
  return (
    <div
      className={`msg-row${active ? " msg-row-active" : ""}${!message.read ? " msg-row-unread" : ""}`}
      onClick={onClick}
    >
      <div
        className="msg-row-avatar"
        style={{
          background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
        }}
      >
        {getInitials(message.name)}
      </div>
      <div className="msg-row-body">
        <div className="msg-row-top">
          <span className="msg-row-name">{message.name}</span>
          <span className="msg-row-date">{formatDate(message.createdAt)}</span>
        </div>
        <p className="msg-row-subject">
          {SUBJECT_LABELS[message.subject] ?? message.subject}
        </p>
        <p className="msg-row-preview">{message.message}</p>
      </div>
      {starred && (
        <StarIcon
          filled
          style={{ color: "#f59e0b", flexShrink: 0, marginLeft: 4 }}
        />
      )}
    </div>
  );
}

// ─── Main export ─────────────────────────────────────────────────
export default function AdminMessages() {
  const { data: messages = [], isLoading } = useMessages();
  const markReadMutation = useMarkRead();
  const deleteMutation = useDeleteMessage();

  const [selected, setSelected] = useState<Message | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterTab>("all");
  const [starred, setStarred] = useState<Set<number>>(new Set());

  function handleSelect(msg: Message) {
    setSelected(msg);
    if (!msg.read) markReadMutation.mutate(msg.id);
  }

  function handleDelete(id: number) {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        if (selected?.id === id) setSelected(null);
      },
    });
  }

  function handleStar(id: number) {
    setStarred((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const filtered = messages.filter((m) => {
    if (filter === "unread" && m.read) return false;
    if (filter === "starred" && !starred.has(m.id)) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <>
      <style>{CSS}</style>
      <div className="msg-page">
        {/* ── Left sidebar ── */}
        <div className="msg-sidebar">
          {/* Header */}
          <div className="msg-sidebar-header">
            <h1 className="msg-page-title">Messages</h1>
            <p className="msg-page-sub">
              {unreadCount === 0 ? "All caught up!" : `${unreadCount} unread`}
            </p>
          </div>

          {/* Search */}
          <div className="msg-search-wrap">
            <SearchIcon />
            <input
              className="msg-search"
              placeholder="Search messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Filter tabs */}
          <div className="msg-filter-tabs">
            {(["all", "unread", "starred"] as FilterTab[]).map((t) => (
              <button
                key={t}
                className={`msg-filter-tab${filter === t ? " active" : ""}`}
                onClick={() => setFilter(t)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="msg-list">
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="msg-row-skeleton">
                  <div
                    className="sk"
                    style={{ width: 40, height: 40, borderRadius: "50%" }}
                  />
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    <div className="sk" style={{ width: "60%", height: 13 }} />
                    <div className="sk" style={{ width: "40%", height: 11 }} />
                    <div className="sk" style={{ width: "80%", height: 11 }} />
                  </div>
                </div>
              ))
            ) : filtered.length === 0 ? (
              <div className="msg-empty">
                <span style={{ fontSize: 32 }}>📭</span>
                <p>
                  {messages.length === 0
                    ? "No messages yet"
                    : "No messages match"}
                </p>
              </div>
            ) : (
              filtered.map((msg) => (
                <MessageRow
                  key={msg.id}
                  message={msg}
                  active={selected?.id === msg.id}
                  starred={starred.has(msg.id)}
                  onClick={() => handleSelect(msg)}
                />
              ))
            )}
          </div>
        </div>

        {/* ── Right detail ── */}
        <div className="msg-detail-col">
          {selected ? (
            <MessageDetail
              message={selected}
              onDelete={handleDelete}
              onStar={handleStar}
              starred={starred.has(selected.id)}
            />
          ) : (
            <div className="msg-detail-empty">
              <InboxIcon />
              <p>Select a message to read</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── CSS ─────────────────────────────────────────────────────────
const CSS = `
.msg-page {
  display: flex;
  height: calc(100vh - var(--nav-height));
  overflow: hidden;
}

/* ── Sidebar ── */
.msg-sidebar {
  width: 280px;
  flex-shrink: 0;
  border-right: 1px solid var(--border-default);
  display: flex;
  flex-direction: column;
  background: var(--bg-card);
  overflow: hidden;
}

.msg-sidebar-header {
  padding: 20px 16px 12px;
}

.msg-page-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

.msg-page-sub {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

.msg-search-wrap {
  position: relative;
  padding: 0 12px 10px;
  color: var(--text-faint);
}

.msg-search-wrap svg {
  position: absolute;
  left: 22px;
  top: 50%;
  transform: translateY(-60%);
  pointer-events: none;
}

.msg-search {
  width: 100%;
  padding: 9px 12px 9px 36px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-default);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 13px;
  outline: none;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.msg-search::placeholder { color: var(--text-faint); }
.msg-search:focus {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-primary-10);
}

.msg-filter-tabs {
  display: flex;
  gap: 4px;
  padding: 0 12px 10px;
}

.msg-filter-tab {
  flex: 1;
  padding: 6px;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 500;
  border: 1px solid var(--border-default);
  background: var(--bg-surface);
  color: var(--text-muted);
  cursor: pointer;
  font-family: var(--font-sans);
  transition: all var(--transition-fast);
}
.msg-filter-tab:hover { background: var(--bg-elevated); color: var(--text-primary); }
.msg-filter-tab.active {
  background: var(--accent-primary-15);
  color: var(--accent-primary-h);
  border-color: var(--accent-primary-20);
}

.msg-list {
  flex: 1;
  overflow-y: auto;
}

/* ── Message row ── */
.msg-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  cursor: pointer;
  border-bottom: 1px solid var(--border-subtle);
  transition: background var(--transition-fast);
  position: relative;
}
.msg-row:hover { background: var(--bg-surface); }
.msg-row-active { background: var(--accent-primary-10) !important; }
.msg-row-unread .msg-row-name { font-weight: 700; }
.msg-row-unread::before {
  content: "";
  position: absolute;
  left: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent-primary);
}

.msg-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
  letter-spacing: 0.02em;
}

.msg-row-body { flex: 1; min-width: 0; }
.msg-row-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2px; }
.msg-row-name { font-size: 13px; font-weight: 500; color: var(--text-primary); }
.msg-row-date { font-size: 11px; color: var(--text-faint); flex-shrink: 0; }
.msg-row-subject { font-size: 12px; color: var(--text-secondary); margin-bottom: 2px; font-weight: 500; }
.msg-row-preview {
  font-size: 11px; color: var(--text-faint);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

/* ── Skeleton ── */
.msg-row-skeleton {
  display: flex; gap: 10px; padding: 12px 14px; align-items: flex-start;
}
.sk {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: sk-shimmer 1.4s ease-in-out infinite;
  border-radius: 4px;
}
@keyframes sk-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

/* ── Empty ── */
.msg-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 40px 16px; color: var(--text-muted); font-size: 13px; }

/* ── Detail column ── */
.msg-detail-col {
  flex: 1;
  overflow-y: auto;
  background: var(--bg-page);
}

.msg-detail {
  display: flex;
  flex-direction: column;
  padding: 24px 28px;
  height: 100%;
  gap: 0;
}

.msg-detail-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.msg-tool-btn {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-default);
  background: var(--bg-card);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
  font-family: var(--font-sans);
}
.msg-tool-btn:hover { background: var(--bg-elevated); color: var(--text-primary); border-color: var(--border-strong); }
.msg-tool-starred { color: #f59e0b !important; border-color: rgba(245,158,11,0.3) !important; background: rgba(245,158,11,0.08) !important; }
.msg-tool-danger:hover { color: #ef4444 !important; border-color: rgba(239,68,68,0.3) !important; }

.msg-detail-subject {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.02em;
  margin-bottom: 16px;
  line-height: 1.3;
}

.msg-detail-sender {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.msg-detail-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}
.msg-detail-email {
  font-size: 12px;
  color: var(--text-muted);
}

.msg-detail-time {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--text-faint);
  margin-left: auto;
  flex-shrink: 0;
}

.msg-divider {
  height: 1px;
  background: var(--border-subtle);
  margin-bottom: 20px;
}

.msg-detail-body {
  font-size: 14px;
  line-height: 1.8;
  color: var(--text-secondary);
  margin-bottom: 28px;
  flex: 1;
}

.msg-detail-body p {
  margin-bottom: 12px;
  font-weight: 600;
}

/* ── Reply panel ── */
.msg-reply-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: 16px;
}

.msg-reply-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.msg-reply-textarea {
  width: 100%;
  min-height: 100px;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-default);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 14px;
  outline: none;
  resize: vertical;
  line-height: 1.6;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.msg-reply-textarea::placeholder { color: var(--text-faint); }
.msg-reply-textarea:focus {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-primary-10);
}
.msg-reply-textarea:disabled { opacity: 0.6; }

.msg-reply-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}

.msg-reply-sent {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #22c55e;
  padding: 8px 0;
}

.msg-reply-again {
  margin-left: 8px;
  font-size: 12px;
  color: var(--accent-primary-h);
  background: none;
  border: none;
  cursor: pointer;
  font-family: var(--font-sans);
  text-decoration: underline;
}

/* ── Detail empty ── */
.msg-detail-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
  color: var(--text-faint);
  font-size: 14px;
}

/* Spinner */
@keyframes msg-spin { to { transform: rotate(360deg); } }
.msg-spinner { animation: msg-spin 0.7s linear infinite; }
`;

// ─── Icons ───────────────────────────────────────────────────────
function SearchIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function StarIcon({
  filled,
  style,
}: {
  filled?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      style={style}
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function ArchiveIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x="1" y="3" width="22" height="5" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg
      width="12"
      height="12"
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
function ReplyIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="9 17 4 12 9 7" />
      <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    </svg>
  );
}
function SendIcon() {
  return (
    <svg
      width="14"
      height="14"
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
function InboxIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <svg
      className="msg-spinner"
      width="14"
      height="14"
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
