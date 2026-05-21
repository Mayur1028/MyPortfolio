// src/components/Chatbot.tsx
// Smart rule-based chatbot — 100% free, no API calls.
// Pulls live data from every hook so answers always reflect the real portfolio.

import { useState, useRef, useEffect } from "react";
import { useProfile } from "../hooks/useProfile";
import { useProjects } from "../hooks/useProjects";
import { useSkillCategories } from "../hooks/useSkills";
import { useExperiences } from "../hooks/useExperiences";
import { useProducts } from "../hooks/useProducts";
import { useBlogs } from "../hooks/useBlog";
import type { CatWithSkills } from "../hooks/useSkills";
import type { Project, Experience, Product, BlogPost, Profile } from "../types";

// ─── Types ───────────────────────────────────────────────────────
interface Msg {
  id: string;
  role: "user" | "bot";
  text: string;
  time: string;
  links?: { label: string; href: string }[];
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}
function ts() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Intent engine ───────────────────────────────────────────────
interface BotData {
  profile: Profile | undefined;
  projects: Project[];
  skills: CatWithSkills[];
  experiences: Experience[];
  products: Product[];
  blogs: BlogPost[];
}

function match(q: string, ...terms: string[]) {
  return terms.some((t) => q.includes(t));
}

function getReply(
  raw: string,
  data: BotData,
): { text: string; links?: { label: string; href: string }[] } {
  const q = raw.toLowerCase().trim();
  const { profile: p, projects, skills, experiences, products, blogs } = data;
  const name = p?.name ?? "the developer";
  const first = p?.name?.split(" ")[0] ?? "they";

  // ── Greetings ──
  if (
    match(q, "hello", "hi ", "hey", "howdy", "hiya", "sup", "what's up", "yo ")
  )
    return {
      text: `Hey there! 👋 I'm ${first}'s portfolio assistant. I can tell you about their projects, skills, experience, products, blog, or how to get in touch. What would you like to know?`,
    };

  // ── Who are you / what can you do ──
  if (
    match(
      q,
      "who are you",
      "what are you",
      "what can you do",
      "what do you know",
      "help",
      "assist",
    )
  )
    return {
      text: `I'm ${name}'s portfolio assistant 🤖\n\nI can help you with:\n• Their projects & tech stack\n• Work experience & background\n• Skills & technologies\n• Store products & pricing\n• Blog articles\n• How to contact or hire them`,
    };

  // ── About / bio ──
  if (
    match(
      q,
      "about",
      "who is",
      "tell me about",
      "background",
      "yourself",
      "intro",
    )
  )
    return {
      text: p
        ? `${p.name} is a ${p.title} based in ${p.location}.\n\n${p.heroBio}\n\n${p.servicesText}.`
        : `${name} is a skilled developer. Check the About section for full details!`,
      links: [{ label: "About section", href: "/#about" }],
    };

  // ── Availability / hire ──
  if (
    match(
      q,
      "hire",
      "available",
      "availability",
      "freelance",
      "work with",
      "collaborate",
      "opportunity",
      "job",
      "contract",
    )
  )
    return {
      text: p?.isAvailable
        ? `${first} is currently available! 🟢\n\n${p.availability}\n\nBest way to reach out: ${p.email}`
        : `${first} is not taking new projects right now, but you can still reach out at ${p?.email ?? "the contact form"} for future opportunities.`,
      links: [{ label: "Contact section", href: "/#contact" }],
    };

  // ── Contact / email ──
  if (
    match(q, "contact", "email", "reach", "touch", "message", "dm", "connect")
  )
    return {
      text: `You can reach ${name} at:\n📧 ${p?.email ?? "see contact section"}${p?.phone ? `\n📞 ${p.phone}` : ""}${p?.githubUrl ? `\n🐙 GitHub: ${p.githubUrl}` : ""}${p?.linkedinUrl ? `\n💼 LinkedIn: ${p.linkedinUrl}` : ""}`,
      links: [{ label: "Open contact form", href: "/#contact" }],
    };

  // ── Social links ──
  if (match(q, "github", "linkedin", "twitter", "social", "follow"))
    return {
      text: `Here are ${first}'s social profiles:${p?.githubUrl ? `\n🐙 GitHub: ${p.githubUrl}` : ""}${p?.linkedinUrl ? `\n💼 LinkedIn: ${p.linkedinUrl}` : ""}${p?.twitterUrl ? `\n🐦 Twitter/X: ${p.twitterUrl}` : ""}`,
    };

  // ── Resume / CV ──
  if (match(q, "resume", "cv", "download"))
    return {
      text: `You can download ${first}'s latest resume from the navigation bar at the top of the page. 📄`,
      links: [
        {
          label: "Download Resume",
          href: `${import.meta.env.VITE_API_URL || "http://localhost:4000/api"}/upload/resume/view`,
        },
      ],
    };

  // ── Projects — specific project by name ──
  const matchedProject = projects.find(
    (pr) =>
      q.includes(pr.title.toLowerCase()) || q.includes(pr.slug.toLowerCase()),
  );
  if (matchedProject) {
    const pr = matchedProject;
    return {
      text: `**${pr.title}** (${pr.category})\n\n${pr.description}\n\nTech: ${pr.tech.join(", ")}${pr.liveUrl ? `\n🔗 Live: ${pr.liveUrl}` : ""}${pr.githubUrl ? `\n🐙 GitHub: ${pr.githubUrl}` : ""}`,
      links: [{ label: `View ${pr.title}`, href: `/projects/${pr.slug}` }],
    };
  }

  // ── Projects — general ──
  if (
    match(
      q,
      "project",
      "portfolio",
      "built",
      "made",
      "created",
      "work",
      "app",
      "website",
    )
  )
    return {
      text:
        projects.length > 0
          ? `${name} has completed ${p?.projectsCompleted ?? projects.length}+ projects! Here are some highlights:\n\n${projects
              .slice(0, 4)
              .map(
                (pr) => `• **${pr.title}** — ${pr.description.slice(0, 60)}…`,
              )
              .join("\n")}\n\nCheck the Projects section for the full list.`
          : `${name} has worked on ${p?.projectsCompleted ?? "many"} projects. Check the Projects section to explore them!`,
      links: [{ label: "View all projects", href: "/#projects" }],
    };

  // ── Skills — specific tech ──
  const allSkillNames = skills.flatMap((c) =>
    c.skills.map((s) => s.name.toLowerCase()),
  );
  const matchedSkill = allSkillNames.find(
    (s) =>
      q.includes(s.split(" ")[0].toLowerCase()) && s.split(" ")[0].length > 2,
  );
  if (
    matchedSkill &&
    match(
      q,
      "skill",
      "know",
      "use",
      "experience with",
      "familiar",
      "work with",
      "tech",
      "stack",
      matchedSkill.split(" ")[0],
    )
  ) {
    const category = skills.find((c) =>
      c.skills.some((s) => s.name.toLowerCase().includes(matchedSkill)),
    );
    return {
      text: category
        ? `Yes! ${first} works with ${matchedSkill} — it falls under their **${category.title}** skills. Their proficiency level is ${category.skills.find((s) => s.name.toLowerCase().includes(matchedSkill))?.level ?? "high"}%.`
        : `${first} has experience with ${matchedSkill}. Check the Skills section for full details.`,
      links: [{ label: "View all skills", href: "/#skills" }],
    };
  }

  // ── Skills — general ──
  if (
    match(
      q,
      "skill",
      "tech stack",
      "technology",
      "language",
      "framework",
      "tool",
      "stack",
    )
  )
    return {
      text:
        skills.length > 0
          ? `${first}'s tech stack covers:\n\n${skills.map((c) => `**${c.title}**: ${c.skills.map((s) => s.name).join(", ")}`).join("\n\n")}`
          : `${first} works with a wide range of modern technologies. Check the Skills section for the full breakdown!`,
      links: [{ label: "View skills", href: "/#skills" }],
    };

  // ── Experience ──
  if (
    match(
      q,
      "experience",
      "worked",
      "company",
      "job",
      "career",
      "professional",
      "employed",
      "position",
      "role",
    )
  )
    return {
      text:
        experiences.length > 0
          ? `${name} has ${p?.yearsExperience ?? experiences.length}+ years of experience:\n\n${experiences
              .slice(0, 3)
              .map((e) => `• **${e.title}** at ${e.company} (${e.period})`)
              .join("\n")}`
          : `${name} has ${p?.yearsExperience ?? "several"} years of professional experience. Check the Experience section for details.`,
      links: [{ label: "View experience", href: "/#experience" }],
    };

  // ── Education ──
  if (
    match(
      q,
      "education",
      "degree",
      "university",
      "college",
      "study",
      "studied",
      "school",
      "qualification",
      "certified",
    )
  )
    return {
      text: `Check the Education section on ${first}'s portfolio to see their academic background and certifications.`,
      links: [{ label: "View education", href: "/#education" }],
    };

  // ── Store — specific product ──
  const matchedProduct = products.find(
    (pr) =>
      q.includes(pr.title.toLowerCase().split(" ")[0]) ||
      q.includes(pr.slug.toLowerCase()),
  );
  if (
    matchedProduct &&
    match(
      q,
      "product",
      "buy",
      "price",
      "cost",
      "purchase",
      "template",
      "saas",
      "starter",
      matchedProduct.title.toLowerCase().split(" ")[0],
    )
  ) {
    const pr = matchedProduct;
    const discount =
      pr.originalPrice > pr.price
        ? ` ~~$${pr.originalPrice}~~ → **$${pr.price}**`
        : `**$${pr.price}**`;
    return {
      text: `**${pr.title}** (${pr.category})\n${pr.shortDescription}\n\nPrice: ${discount}\n⭐ ${pr.rating}/5 · ${pr.sales} sales`,
      links: [{ label: `View ${pr.title}`, href: `/store/${pr.slug}` }],
    };
  }

  // ── Store — general ──
  if (
    match(
      q,
      "store",
      "product",
      "buy",
      "purchase",
      "template",
      "source code",
      "saas starter",
      "sell",
      "selling",
      "digital",
    )
  )
    return {
      text:
        products.length > 0
          ? `${first} sells ${products.length} digital products in their store:\n\n${products
              .slice(0, 4)
              .map((pr) => `• **${pr.title}** — $${pr.price} (${pr.category})`)
              .join("\n")}\n\nAll include instant download!`
          : `${first} sells digital products like templates, source code and SaaS starters. Check the store!`,
      links: [{ label: "Browse the store", href: "/store" }],
    };

  // ── Blog — specific topic ──
  const matchedPost = blogs.find(
    (b) =>
      b.tags.some((t) => q.includes(t.toLowerCase())) ||
      q.includes(b.title.toLowerCase().split(" ").slice(0, 2).join(" ")),
  );
  if (
    matchedPost &&
    match(q, "blog", "article", "post", "read", "write", "wrote", "written")
  ) {
    return {
      text: `Here's a relevant article:\n\n**${matchedPost.title}**\n${matchedPost.excerpt}\n\n${matchedPost.readTime} · ${matchedPost.views.toLocaleString()} views`,
      links: [{ label: "Read article", href: `/blog/${matchedPost.slug}` }],
    };
  }

  // ── Blog — general ──
  if (match(q, "blog", "article", "post", "write", "writing", "read"))
    return {
      text:
        blogs.length > 0
          ? `${first} writes about ${[...new Set(blogs.map((b) => b.category))].join(", ")}.\n\nLatest articles:\n${blogs
              .slice(0, 3)
              .map((b) => `• **${b.title}** (${b.readTime})`)
              .join("\n")}`
          : `${first} shares articles on web development, design, and more. Check the blog!`,
      links: [{ label: "Read the blog", href: "/blog" }],
    };

  // ── Stats ──
  if (
    match(
      q,
      "statistic",
      "stats",
      "number",
      "how many",
      "total",
      "count",
      "clients",
      "years",
    )
  )
    return {
      text: p
        ? `Here's ${first}'s track record:\n\n• 🗓️ ${p.yearsExperience} years of experience\n• 🚀 ${p.projectsCompleted} projects completed\n• 😊 ${p.happyClients} happy clients\n• 📦 ${p.productsSold} products sold`
        : `Check the About section for ${first}'s stats and track record.`,
    };

  // ── Location ──
  if (
    match(
      q,
      "location",
      "based",
      "where",
      "city",
      "country",
      "timezone",
      "remote",
    )
  )
    return {
      text: p
        ? `${name} is based in **${p.location}**. They're open to remote work and collaborations worldwide! 🌍`
        : "Check the About section for location details.",
    };

  // ── Pricing / rate ──
  if (
    match(
      q,
      "rate",
      "cost",
      "price",
      "charge",
      "fee",
      "hourly",
      "budget",
      "quote",
    )
  )
    return {
      text: `For project pricing, it depends on scope and requirements. Reach out directly to get a quote — ${p?.email ?? "use the contact form"}.`,
      links: [{ label: "Get in touch", href: "/#contact" }],
    };

  // ── Thanks ──
  if (match(q, "thank", "thanks", "cheers", "appreciate", "helpful"))
    return {
      text: `You're welcome! 😊 Feel free to ask anything else. I'm here to help you learn more about ${name}'s work.`,
    };

  // ── Bye ──
  if (match(q, "bye", "goodbye", "cya", "see you", "later", "take care"))
    return {
      text: `Goodbye! 👋 Hope you found what you were looking for. Don't hesitate to come back if you have more questions!`,
    };

  // ── Fallback ──
  return {
    text: `Hmm, I'm not sure about that one!\n\nHere's what I can help with:\n• Projects & work\n• Skills & tech stack\n• Experience & background\n• Store & products\n• Blog articles\n• Contact & hiring\n\nOr reach out directly at ${p?.email ?? "the contact form"}!`,
    links: [{ label: "Contact", href: "/#contact" }],
  };
}

// ─── Quick replies ────────────────────────────────────────────────
const QUICK_REPLIES = [
  "Tell me about your projects",
  "What's your tech stack?",
  "How can I hire you?",
  "Browse the store",
];

// ─── Component ───────────────────────────────────────────────────
export default function Chatbot() {
  const { data: profile } = useProfile();
  const { data: projects = [] } = useProjects();
  const { data: skills = [] } = useSkillCategories();
  const { data: experiences = [] } = useExperiences();
  const { data: products = [] } = useProducts();
  const { data: blogs = [] } = useBlogs();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const firstName = profile?.name?.split(" ")[0] ?? "the owner";
  const introText = `Hi! 👋 I'm ${firstName}'s portfolio assistant. Ask me about their projects, skills, experience, or how to get in touch!`;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 120);
    if (messages.length === 0) {
      setMessages([{ id: "intro", role: "bot", text: introText, time: ts() }]);
    }
  }, [open]);

  // Update intro when profile name loads
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === "intro" ? { ...m, text: introText } : m)),
    );
  }, [profile?.name]);

  const data: BotData = {
    profile: profile ?? undefined,

    projects,
    skills,
    experiences,
    products,
    blogs,
  };

  function send(text: string) {
    if (!text.trim() || thinking) return;
    const userMsg: Msg = {
      id: uid(),
      role: "user",
      text: text.trim(),
      time: ts(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);

    const delay = 400 + Math.random() * 350;
    setTimeout(() => {
      const { text: replyText, links } = getReply(text, data);
      setMessages((prev) => [
        ...prev,
        { id: uid(), role: "bot", text: replyText, links, time: ts() },
      ]);
      setThinking(false);
    }, delay);
  }

  const showQuickReplies = messages.length <= 1 && !thinking;

  return (
    <>
      <style>{CSS}</style>

      {/* ── Panel ── */}
      <div className={`cb-panel${open ? " cb-panel--open" : ""}`}>
        {/* Header */}
        <div className="cb-header">
          <div className="cb-header-avatar">
            <BotIcon />
          </div>
          <div className="cb-header-info">
            <span className="cb-header-name">Portfolio Assistant</span>
            <span className="cb-header-status">
              <span className="cb-status-dot" /> Online
            </span>
          </div>
          <button
            className="cb-close-btn"
            onClick={() => setOpen(false)}
            aria-label="Close"
          >
            <XIcon />
          </button>
        </div>

        {/* Messages */}
        <div className="cb-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`cb-row cb-row--${msg.role}`}>
              {msg.role === "bot" && (
                <div className="cb-avatar-sm">
                  <BotIcon small />
                </div>
              )}
              <div className="cb-bubble-wrap">
                <div className={`cb-bubble cb-bubble--${msg.role}`}>
                  <BubbleText text={msg.text} />
                  {msg.links && msg.links.length > 0 && (
                    <div className="cb-links">
                      {msg.links.map((l) => (
                        <a
                          key={l.href}
                          href={l.href}
                          className="cb-link"
                          target={
                            l.href.startsWith("http") ? "_blank" : undefined
                          }
                          rel={
                            l.href.startsWith("http")
                              ? "noopener noreferrer"
                              : undefined
                          }
                          onClick={() => {
                            if (l.href.startsWith("/#")) {
                              const id = l.href.replace("/#", "");
                              setTimeout(
                                () =>
                                  document
                                    .getElementById(id)
                                    ?.scrollIntoView({ behavior: "smooth" }),
                                80,
                              );
                            }
                          }}
                        >
                          <ArrowRightIcon /> {l.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <span className="cb-time">{msg.time}</span>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {thinking && (
            <div className="cb-row cb-row--bot">
              <div className="cb-avatar-sm">
                <BotIcon small />
              </div>
              <div className="cb-bubble cb-bubble--bot cb-bubble--typing">
                <span className="cb-dot" />
                <span className="cb-dot" />
                <span className="cb-dot" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Quick replies */}
        {showQuickReplies && (
          <div className="cb-quick">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                className="cb-quick-btn"
                onClick={() => send(qr)}
              >
                {qr}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <form
          className="cb-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            ref={inputRef}
            className="cb-input"
            placeholder="Ask me anything…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            autoComplete="off"
          />
          <button
            type="submit"
            className={`cb-send-btn${input.trim() && !thinking ? " cb-send-btn--active" : ""}`}
            disabled={!input.trim() || thinking}
          >
            <SendIcon />
          </button>
        </form>
      </div>

      {/* ── Trigger ── */}
      <button
        className="cb-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat"}
      >
        <span className="cb-trigger-dot" />
        {open ? <XIcon size={20} /> : <ChatIcon />}
      </button>
    </>
  );
}

// ── Renders **bold** text inline ──
function BubbleText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

// ─── CSS ─────────────────────────────────────────────────────────
const CSS = `
.cb-panel {
  position: fixed; bottom: 88px; right: 24px;
  width: 348px; max-height: 520px;
  display: flex; flex-direction: column;
  border-radius: var(--radius-xl);
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  box-shadow: 0 24px 60px rgba(0,0,0,0.22), 0 0 0 1px rgba(99,102,241,0.06);
  z-index: 200; overflow: hidden;
  pointer-events: none; opacity: 0;
  transform: translateY(14px) scale(0.97);
  transform-origin: bottom right;
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.cb-panel--open { pointer-events: auto; opacity: 1; transform: translateY(0) scale(1); }
@media (max-width: 420px) { .cb-panel { width: calc(100vw - 32px); right: 16px; bottom: 80px; } }

.cb-header {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 16px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-cyan) 100%);
}
.cb-header-avatar {
  width: 38px; height: 38px; border-radius: 50%;
  background: rgba(255,255,255,0.18);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.cb-header-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.cb-header-name { font-size: 14px; font-weight: 600; color: #fff; }
.cb-header-status { display: flex; align-items: center; gap: 5px; font-size: 11px; color: rgba(255,255,255,0.78); }
.cb-status-dot {
  width: 6px; height: 6px; border-radius: 50%; background: #4ade80;
  box-shadow: 0 0 6px rgba(74,222,128,0.8); animation: cb-pulse 2s ease-in-out infinite;
}
@keyframes cb-pulse { 0%,100%{opacity:1} 50%{opacity:0.55} }
.cb-close-btn {
  width: 28px; height: 28px; border-radius: var(--radius-sm);
  background: rgba(255,255,255,0.15); border: none; color: #fff;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: background 150ms; flex-shrink: 0;
}
.cb-close-btn:hover { background: rgba(255,255,255,0.28); }

.cb-messages {
  flex: 1; overflow-y: auto; padding: 16px 14px;
  display: flex; flex-direction: column; gap: 14px;
}
.cb-messages::-webkit-scrollbar { width: 4px; }
.cb-messages::-webkit-scrollbar-thumb { background: var(--border-default); border-radius: 99px; }

.cb-row { display: flex; align-items: flex-end; gap: 8px; }
.cb-row--user { flex-direction: row-reverse; }
.cb-row--bot  { flex-direction: row; }

.cb-avatar-sm {
  width: 28px; height: 28px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.cb-bubble-wrap { max-width: 78%; display: flex; flex-direction: column; gap: 3px; }
.cb-row--user .cb-bubble-wrap { align-items: flex-end; }
.cb-row--bot  .cb-bubble-wrap { align-items: flex-start; }

.cb-bubble { padding: 9px 13px; font-size: 13px; line-height: 1.6; white-space: pre-wrap; word-break: break-word; }
.cb-bubble--user { background: var(--accent-primary); color: #fff; border-radius: 16px 16px 4px 16px; }
.cb-bubble--bot  { background: var(--bg-surface); color: var(--text-primary); border: 1px solid var(--border-subtle); border-radius: 16px 16px 16px 4px; }

.cb-links { display: flex; flex-direction: column; gap: 5px; margin-top: 8px; }
.cb-link {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11px; font-weight: 600; color: var(--accent-primary-h);
  text-decoration: none; padding: 4px 8px;
  border-radius: var(--radius-sm);
  background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2);
  transition: all 150ms; width: fit-content;
}
.cb-link:hover { background: rgba(99,102,241,0.18); border-color: rgba(99,102,241,0.35); }

.cb-bubble--typing { display: flex; align-items: center; gap: 5px; padding: 12px 16px; }
.cb-dot {
  width: 7px; height: 7px; border-radius: 50%; background: var(--text-faint);
  display: inline-block; animation: cb-bounce 1.2s ease-in-out infinite;
}
.cb-dot:nth-child(2) { animation-delay: 0.2s; }
.cb-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes cb-bounce { 0%,60%,100%{transform:translateY(0);opacity:0.4} 30%{transform:translateY(-6px);opacity:1} }

.cb-time { font-size: 10px; color: var(--text-faint); padding: 0 4px; }

.cb-quick { padding: 4px 14px 10px; display: flex; gap: 6px; flex-wrap: wrap; flex-shrink: 0; }
.cb-quick-btn {
  padding: 5px 11px; border-radius: 99px;
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-secondary); font-size: 11px; font-family: var(--font-sans);
  cursor: pointer; transition: all 150ms; white-space: nowrap;
}
.cb-quick-btn:hover { border-color: var(--accent-primary); color: var(--accent-primary-h); background: rgba(99,102,241,0.08); }

.cb-input-row { border-top: 1px solid var(--border-subtle); padding: 10px 12px; display: flex; gap: 8px; flex-shrink: 0; }
.cb-input {
  flex: 1; padding: 8px 12px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-primary); font-size: 13px; font-family: var(--font-sans);
  outline: none; transition: border-color 150ms;
}
.cb-input:focus { border-color: var(--accent-primary); }

.cb-send-btn {
  width: 36px; height: 36px; border-radius: var(--radius-md); border: none;
  background: var(--bg-elevated); color: var(--text-faint);
  display: flex; align-items: center; justify-content: center;
  cursor: not-allowed; transition: all 150ms; flex-shrink: 0;
}
.cb-send-btn--active { background: var(--accent-primary); color: #fff; cursor: pointer; }
.cb-send-btn--active:hover { background: var(--accent-primary-h); transform: scale(1.05); }

.cb-trigger {
  position: fixed; bottom: 24px; right: 24px;
  width: 52px; height: 52px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  border: none; color: #fff;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; box-shadow: 0 4px 20px rgba(99,102,241,0.45);
  transition: transform 200ms ease, box-shadow 200ms ease; z-index: 201;
}
.cb-trigger:hover { transform: scale(1.08); box-shadow: 0 6px 28px rgba(99,102,241,0.6); }
.cb-trigger-dot {
  position: absolute; top: 3px; right: 3px;
  width: 11px; height: 11px; border-radius: 50%;
  background: #22c55e; border: 2px solid var(--bg-page);
  box-shadow: 0 0 6px rgba(34,197,94,0.7);
}
`;

// ─── Icons ────────────────────────────────────────────────────────
function BotIcon({ small }: { small?: boolean }) {
  const s = small ? 13 : 17;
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
function XIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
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
function ArrowRightIcon() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
