import { useState, useRef, useEffect } from "react";

type Message = {
  id: string;
  role: "user" | "bot";
  text: string;
  time: string;
};

const QUICK_REPLIES = [
  "View my projects",
  "Get in touch",
  "Download resume",
  "My tech stack",
];

const BOT_INTRO: Message = {
  id: "intro",
  role: "bot",
  text: "Hi! 👋 I'm John's AI assistant. How can I help you today?",
  time: now(),
};

function now() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* Very simple rule-based responses — swap with real API later */
function getBotReply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("project"))
    return "I've worked on 50+ projects! Check out the Projects section above to see highlights — or ask me about a specific one.";
  if (q.includes("contact") || q.includes("touch"))
    return "You can reach John at hello@johndoe.dev or use the Contact form at the bottom of the page.";
  if (q.includes("resume") || q.includes("cv"))
    return "You can download my latest resume using the Resume button in the top navigation bar.";
  if (q.includes("stack") || q.includes("tech") || q.includes("skill"))
    return "My core stack is React, Next.js, Node.js, TypeScript, PostgreSQL, and Prisma. Full details are in the Skills section!";
  if (q.includes("store") || q.includes("product"))
    return "I sell templates, SaaS starters, and source code in the Store section. Take a look!";
  if (q.includes("blog"))
    return "I write about web dev, design, and career growth. Head to the Blog section to read my latest articles.";
  if (q.includes("hello") || q.includes("hi") || q.includes("hey"))
    return "Hey there! 👋 Great to meet you. What would you like to know?";
  return "That's a great question! Feel free to use the Contact section for detailed enquiries and I'll get back to you ASAP.";
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([BOT_INTRO]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text,
      time: now(),
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setTyping(true);

    setTimeout(() => {
      setTyping(false);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "bot",
        text: getBotReply(text),
        time: now(),
      };
      setMessages((m) => [...m, botMsg]);
    }, 900);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* ── Chat panel ─────────────────────────────────── */}
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: 84,
            right: 24,
            width: 340,
            maxHeight: 480,
            display: "flex",
            flexDirection: "column",
            borderRadius: "var(--radius-xl)",
            background: "var(--bg-card)",
            border: "1px solid var(--border-default)",
            boxShadow: "var(--shadow-lg)",
            zIndex: 200,
            overflow: "hidden",
            animation: "fade-up 0.25s ease both",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "14px 18px",
              background:
                "linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-cyan) 100%)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.20)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <BotIcon />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>
                AI Assistant
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,0.75)",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#4ade80",
                    display: "inline-block",
                  }}
                />
                Online
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: "rgba(255,255,255,0.15)",
                border: "none",
                borderRadius: "var(--radius-sm)",
                color: "#fff",
                width: 28,
                height: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <XIcon />
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "16px 14px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: "flex",
                  flexDirection: msg.role === "user" ? "row-reverse" : "row",
                  alignItems: "flex-end",
                  gap: 8,
                }}
              >
                {/* Avatar */}
                {msg.role === "bot" && (
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background:
                        "linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <BotIcon small />
                  </div>
                )}

                <div
                  style={{
                    maxWidth: "75%",
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                    alignItems: msg.role === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      padding: "9px 13px",
                      borderRadius:
                        msg.role === "user"
                          ? "var(--radius-lg) var(--radius-lg) var(--radius-sm) var(--radius-lg)"
                          : "var(--radius-lg) var(--radius-lg) var(--radius-lg) var(--radius-sm)",
                      background:
                        msg.role === "user"
                          ? "var(--accent-primary)"
                          : "var(--bg-surface)",
                      color:
                        msg.role === "user" ? "#fff" : "var(--text-primary)",
                      fontSize: 13,
                      lineHeight: 1.55,
                      border:
                        msg.role === "bot"
                          ? "1px solid var(--border-subtle)"
                          : "none",
                    }}
                  >
                    {msg.text}
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      color: "var(--text-faint)",
                      padding: "0 4px",
                    }}
                  >
                    {msg.time}
                  </span>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {typing && (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background:
                      "linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <BotIcon small />
                </div>
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius:
                      "var(--radius-lg) var(--radius-lg) var(--radius-lg) var(--radius-sm)",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                    display: "flex",
                    gap: 5,
                    alignItems: "center",
                  }}
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "var(--text-faint)",
                        animation: `typing-dot 1.2s ease-in-out ${i * 0.2}s infinite`,
                        display: "block",
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick replies */}
          {messages.length <= 2 && (
            <div
              style={{
                padding: "0 14px 10px",
                display: "flex",
                gap: 6,
                flexWrap: "wrap",
                flexShrink: 0,
              }}
            >
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr}
                  onClick={() => sendMessage(qr)}
                  style={{
                    padding: "5px 11px",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--border-default)",
                    background: "var(--bg-surface)",
                    color: "var(--text-secondary)",
                    fontSize: 11,
                    fontFamily: "var(--font-sans)",
                    cursor: "pointer",
                    transition: "all var(--transition-fast)",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = "var(--accent-primary)";
                    el.style.color = "var(--accent-primary-h)";
                    el.style.background = "var(--accent-primary-10)";
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = "var(--border-default)";
                    el.style.color = "var(--text-secondary)";
                    el.style.background = "var(--bg-surface)";
                  }}
                >
                  {qr}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            style={{
              borderTop: "1px solid var(--border-subtle)",
              padding: "12px 14px",
              display: "flex",
              gap: 8,
              flexShrink: 0,
            }}
          >
            <input
              type="text"
              placeholder="Ask me anything…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-default)",
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                fontSize: 13,
                fontFamily: "var(--font-sans)",
                outline: "none",
              }}
            />
            <button
              type="submit"
              disabled={!input.trim()}
              style={{
                width: 36,
                height: 36,
                borderRadius: "var(--radius-md)",
                background: input.trim()
                  ? "var(--accent-primary)"
                  : "var(--bg-elevated)",
                color: input.trim() ? "#fff" : "var(--text-faint)",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: input.trim() ? "pointer" : "not-allowed",
                transition: "all var(--transition-fast)",
                flexShrink: 0,
              }}
            >
              <SendIcon />
            </button>
          </form>
        </div>
      )}

      {/* ── Floating trigger button ─────────────────────── */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open chat"
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          width: 52,
          height: 52,
          borderRadius: "50%",
          background:
            "linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))",
          border: "none",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "0 4px 20px rgba(99,102,241,0.45)",
          transition:
            "transform var(--transition-fast), box-shadow var(--transition-fast)",
          zIndex: 200,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.transform = "scale(1.08)";
          (e.currentTarget as HTMLElement).style.boxShadow =
            "0 6px 28px rgba(99,102,241,0.55)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.transform = "scale(1)";
          (e.currentTarget as HTMLElement).style.boxShadow =
            "0 4px 20px rgba(99,102,241,0.45)";
        }}
      >
        {/* Green online dot */}
        <span
          style={{
            position: "absolute",
            top: 3,
            right: 3,
            width: 11,
            height: 11,
            borderRadius: "50%",
            background: "#22c55e",
            border: "2px solid var(--bg-page)",
            boxShadow: "0 0 6px rgba(34,197,94,0.7)",
          }}
        />
        {open ? <XIcon /> : <ChatIcon />}
      </button>

      {/* Typing dot keyframes */}
      <style>{`
        @keyframes typing-dot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30%            { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </>
  );
}

/* ── Icons ──────────────────────────────────────────────── */
function ChatIcon() {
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
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function BotIcon({ small }: { small?: boolean }) {
  const s = small ? 12 : 16;
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <circle cx="9" cy="16" r="1" fill="white" stroke="none" />
      <circle cx="15" cy="16" r="1" fill="white" stroke="none" />
      <path d="M12 11V7" />
      <circle cx="12" cy="5" r="2" />
    </svg>
  );
}
function SendIcon() {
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
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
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
