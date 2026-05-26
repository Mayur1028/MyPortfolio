// src/pages/admin/Blog.tsx
// v4: fixed list rendering, fixed HTML round-trip corruption on save

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  useLayoutEffect,
} from "react";
import {
  useAdminBlogs,
  useCreateBlogPost,
  useUpdateBlogPost,
  useDeleteBlogPost,
} from "../../hooks/useBlog";
import type { BlogPost } from "../../types";
import { useProfile, useUpdateProfile } from "../../hooks/useProfile";
import api from "../../services/api";

type BlockType =
  | "paragraph"
  | "heading"
  | "image"
  | "code"
  | "divider"
  | "quote";

interface BlockBase {
  id: string;
  type: BlockType;
}
interface ParagraphBlock extends BlockBase {
  type: "paragraph";
  html: string;
  align: "left" | "center" | "right";
}
interface HeadingBlock extends BlockBase {
  type: "heading";
  level: 2 | 3;
  text: string;
}
interface ImageBlock extends BlockBase {
  type: "image";
  url: string;
  alt: string;
  caption: string;
  uploading?: boolean;
}
interface CodeBlock extends BlockBase {
  type: "code";
  language: string;
  code: string;
}
interface DividerBlock extends BlockBase {
  type: "divider";
}
interface QuoteBlock extends BlockBase {
  type: "quote";
  html: string;
  attribution: string;
}
type Block =
  | ParagraphBlock
  | HeadingBlock
  | ImageBlock
  | CodeBlock
  | DividerBlock
  | QuoteBlock;

// ── SERIALIZATION ──────────────────────────────────────────────

/**
 * Normalise contentEditable HTML (Chrome wraps lines in <div>, Firefox uses <br>).
 * We do NOT convert to markdown — we store raw HTML to avoid round-trip loss.
 */
function normaliseEditorHtml(html: string): string {
  if (!html) return "";
  let s = html;
  s = s.replace(/<div><br\s*\/?><\/div>/gi, "<br>");
  s = s.replace(/<\/div><div>/gi, "<br>");
  s = s.replace(/<div>/gi, "").replace(/<\/div>/gi, "");
  s = s.replace(/\n/g, "<br>"); // ← convert newlines to <br> instead of space
  s = s.replace(/(<br\s*\/?>\s*){2,}/gi, "<br>"); // collapse multiple <br> to one
  return s.trim();
}

function encodeHtml(html: string): string {
  try {
    return btoa(unescape(encodeURIComponent(html)));
  } catch {
    return btoa(html);
  }
}

function decodeHtml(b64: string): string {
  try {
    return decodeURIComponent(escape(atob(b64)));
  } catch {
    try {
      return atob(b64);
    } catch {
      return "";
    }
  }
}

/** Legacy plain-markdown → HTML for content saved before v4 */
function legacyMdToHtml(md: string): string {
  if (!md) return "";
  return md
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/__(.+?)__/g, "<u>$1</u>")
    .replace(/~~(.+?)~~/g, "<s>$1</s>")
    .replace(
      /\[(.+?)\]\((.+?)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>',
    )
    .replace(/\n/g, "<br/>");
}

function decodeHtmlField(raw: string): string {
  const m = raw.match(/^:::html:::(.+)$/);
  if (m) return decodeHtml(m[1]);
  return legacyMdToHtml(raw);
}

function encodeHtmlField(html: string): string {
  return `:::html:::${encodeHtml(html)}`;
}

function blocksToContent(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "heading":
          return `${"#".repeat(b.level)} ${b.text}`;
        case "paragraph": {
          const cleaned = normaliseEditorHtml(b.html);
          if (!cleaned || cleaned === "<br>") return "";
          const ap =
            b.align === "center"
              ? ":::center:::"
              : b.align === "right"
                ? ":::right:::"
                : "";
          const enc = encodeHtmlField(cleaned);
          return ap ? `${ap}\n${enc}` : enc;
        }
        case "quote": {
          const enc = encodeHtmlField(normaliseEditorHtml(b.html));
          return `> ${enc}${b.attribution ? `\n> — ${b.attribution}` : ""}`;
        }
        case "image":
          return `![${b.alt || "image"}](${b.url})${b.caption ? `\n*${b.caption}*` : ""}`;
        case "code":
          return `\`\`\`${b.language}\n${b.code}\n\`\`\``;
        case "divider":
          return "---";
        default:
          return "";
      }
    })
    .filter(Boolean)
    .join("\n\n");
}

function blocksToSectionImages(blocks: Block[]): string {
  const imgs = blocks
    .filter((b): b is ImageBlock => b.type === "image" && !!b.url)
    .map((b) => ({
      heading: b.alt || "image",
      imageUrl: b.url,
      ...(b.caption ? { caption: b.caption } : {}),
    }));
  return JSON.stringify(imgs);
}


function splitChunks(content: string): string[] {
  const chunks: string[] = [];
  let current = "";
  let inCode = false;
  for (const line of content.split("\n")) {
    if (line.startsWith("```")) {
      inCode = !inCode;
      current += line + "\n";
      if (!inCode) {
        chunks.push(current.trim());
        current = "";
      }
    } else if (!inCode && line === "" && current.trim() !== "") {
      chunks.push(current.trim());
      current = "";
    } else {
      current += line + "\n";
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.filter(Boolean);
}

function contentToBlocks(content: string): Block[] {
  if (!content?.trim()) return [makeBlock("paragraph")];
  const blocks: Block[] = [];
  for (const chunk of splitChunks(content)) {
    // ← only this line changed
    const t = chunk.trim();
    if (!t) continue;
    const h2 = t.match(/^## (.+)$/);
    if (h2) {
      blocks.push({ id: uid(), type: "heading", level: 2, text: h2[1] });
      continue;
    }
    const h3 = t.match(/^### (.+)$/);
    if (h3) {
      blocks.push({ id: uid(), type: "heading", level: 3, text: h3[1] });
      continue;
    }
    const code = t.match(/^```(\w*)\n([\s\S]*?)```$/);
    if (code) {
      blocks.push({
        id: uid(),
        type: "code",
        language: code[1] || "plaintext",
        code: code[2].trim(),
      });
      continue;
    }
    if (t === "---") {
      blocks.push({ id: uid(), type: "divider" });
      continue;
    }
    const img = t.match(/^!\[(.+?)\]\((.+?)\)(?:\n\*(.+?)\*)?$/);
    if (img) {
      blocks.push({
        id: uid(),
        type: "image",
        alt: img[1] === "image" ? "" : img[1],
        url: img[2],
        caption: img[3] ?? "",
      });
      continue;
    }
    const quote = t.match(/^> ([\s\S]+?)(?:\n> — (.+))?$/);
    if (quote) {
      blocks.push({
        id: uid(),
        type: "quote",
        html: decodeHtmlField(quote[1]),
        attribution: quote[2] ?? "",
      });
      continue;
    }
    let align: "left" | "center" | "right" = "left";
    let text = t;
    if (text.startsWith(":::center:::")) {
      align = "center";
      text = text.replace(/^:::center:::\n?/, "");
    } else if (text.startsWith(":::right:::")) {
      align = "right";
      text = text.replace(/^:::right:::\n?/, "");
    }
    blocks.push({
      id: uid(),
      type: "paragraph",
      html: decodeHtmlField(text),
      align,
    });
  }
  return blocks.length ? blocks : [makeBlock("paragraph")];
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function makeBlock(type: BlockType): Block {
  switch (type) {
    case "paragraph":
      return { id: uid(), type: "paragraph", html: "", align: "left" };
    case "heading":
      return { id: uid(), type: "heading", level: 2, text: "" };
    case "image":
      return { id: uid(), type: "image", url: "", alt: "", caption: "" };
    case "code":
      return { id: uid(), type: "code", language: "javascript", code: "" };
    case "divider":
      return { id: uid(), type: "divider" };
    case "quote":
      return { id: uid(), type: "quote", html: "", attribution: "" };
  }
}

const LANGUAGES = [
  "javascript",
  "typescript",
  "jsx",
  "tsx",
  "python",
  "bash",
  "shell",
  "json",
  "html",
  "css",
  "sql",
  "java",
  "go",
  "rust",
  "php",
  "ruby",
  "yaml",
  "dockerfile",
  "markdown",
  "plaintext",
];
const CATEGORIES = [
  "Tutorial",
  "Web Dev",
  "DevOps",
  "Career",
  "AI",
  "Design",
  "Security",
  "Open Source",
  "General",
];
const CATEGORY_COLORS: Record<string, string> = {
  Tutorial: "#818cf8",
  "Web Dev": "#38bdf8",
  DevOps: "#34d399",
  Career: "#f59e0b",
  AI: "#a78bfa",
  Design: "#f472b6",
  Security: "#fb923c",
  "Open Source": "#4ade80",
  General: "#94a3b8",
};

function getCatColor(cat: string) {
  return CATEGORY_COLORS[cat] ?? "#94a3b8";
}
function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
function formatDate(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
function useToast() {
  const [t, setT] = useState<{ msg: string; ok: boolean } | null>(null);
  const show = (msg: string, ok = true) => {
    setT({ msg, ok });
    setTimeout(() => setT(null), 3000);
  };
  return { t, show };
}
// ── RICH TEXT EDITOR ───────────────────────────────────────────

interface RichEditorProps {
  initialHtml: string;
  align?: "left" | "center" | "right";
  placeholder?: string;
  onHtmlChange: (html: string) => void;
  onAlignChange?: (align: "left" | "center" | "right") => void;
  minHeight?: number;
  className?: string;
}

function RichEditor({
  initialHtml,
  align = "left",
  placeholder,
  onHtmlChange,
  onAlignChange,
  minHeight = 60,
  className = "",
}: RichEditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const savedRange = useRef<Range | null>(null);

  useLayoutEffect(() => {
    if (ref.current && !initializedRef.current) {
      ref.current.innerHTML = initialHtml;
      initializedRef.current = true;
    }
  }, []);

  const saveRange = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0)
      savedRange.current = sel.getRangeAt(0).cloneRange();
  };
  const restoreRange = () => {
    const sel = window.getSelection();
    if (sel && savedRange.current) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };

  const emit = () => {
    if (ref.current) onHtmlChange(normaliseEditorHtml(ref.current.innerHTML));
  };

  const exec = (cmd: string, value?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, value);
    setTimeout(emit, 0);
  };

  const setAlign = (a: "left" | "center" | "right") => {
    onAlignChange?.(a);
    exec(
      { left: "justifyLeft", center: "justifyCenter", right: "justifyRight" }[
        a
      ],
    );
  };

  const insertLink = () => {
    saveRange();
    setShowLinkDialog(true);
    setLinkUrl("");
  };
  const confirmLink = () => {
    if (!linkUrl.trim()) {
      setShowLinkDialog(false);
      return;
    }
    restoreRange();
    ref.current?.focus();
    const url = linkUrl.startsWith("http") ? linkUrl : `https://${linkUrl}`;
    document.execCommand("createLink", false, url);
    ref.current?.querySelectorAll("a").forEach((a) => {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
    emit();
    setShowLinkDialog(false);
  };

  return (
    <div className={`re-wrap ${className}`}>
      <div className="re-toolbar">
        <div className="re-tb-group">
          <ToolbarBtn cmd="bold" exec={exec} title="Bold (⌘B)">
            <BoldIcon />
          </ToolbarBtn>
          <ToolbarBtn cmd="italic" exec={exec} title="Italic (⌘I)">
            <ItalicIcon />
          </ToolbarBtn>
          <ToolbarBtn cmd="underline" exec={exec} title="Underline (⌘U)">
            <UnderlineIcon />
          </ToolbarBtn>
          <ToolbarBtn cmd="strikeThrough" exec={exec} title="Strikethrough">
            <StrikeIcon />
          </ToolbarBtn>
        </div>
        <div className="re-tb-sep" />
        <div className="re-tb-group">
          <ToolbarBtn cmd="insertUnorderedList" exec={exec} title="Bullet list">
            <BulletIcon />
          </ToolbarBtn>
          <ToolbarBtn cmd="insertOrderedList" exec={exec} title="Numbered list">
            <NumberedIcon />
          </ToolbarBtn>
        </div>
        <div className="re-tb-sep" />
        <div className="re-tb-group">
          {(["left", "center", "right"] as const).map((a) => (
            <button
              key={a}
              className={`re-tb-btn${align === a ? " active" : ""}`}
              onMouseDown={(e) => {
                e.preventDefault();
                setAlign(a);
              }}
              title={`Align ${a}`}
            >
              {a === "left" ? (
                <AlignLeftIcon />
              ) : a === "center" ? (
                <AlignCenterIcon />
              ) : (
                <AlignRightIcon />
              )}
            </button>
          ))}
        </div>
        <div className="re-tb-sep" />
        <div className="re-tb-group">
          <button
            className="re-tb-btn"
            onMouseDown={(e) => {
              e.preventDefault();
              insertLink();
            }}
            title="Insert link"
          >
            <LinkIcon />
          </button>
          <ToolbarBtn cmd="removeFormat" exec={exec} title="Clear formatting">
            <ClearIcon />
          </ToolbarBtn>
        </div>
      </div>

      {showLinkDialog && (
        <div className="re-link-dialog">
          <input
            className="re-link-input"
            autoFocus
            placeholder="https://example.com"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") confirmLink();
              if (e.key === "Escape") setShowLinkDialog(false);
            }}
          />
          <button className="re-link-confirm" onClick={confirmLink}>
            Insert
          </button>
          <button
            className="re-link-cancel"
            onClick={() => setShowLinkDialog(false)}
          >
            ✕
          </button>
        </div>
      )}

      <div
        ref={ref}
        className="re-content"
        contentEditable
        suppressContentEditableWarning
        style={{ textAlign: align, minHeight }}
        onInput={emit}
        onBlur={emit}
        onKeyDown={(e) => {
          if (e.key === "Tab") {
            e.preventDefault();
            exec("indent");
          }
          if ((e.ctrlKey || e.metaKey) && e.key === "k") {
            e.preventDefault();
            insertLink();
          }
        }}
        data-placeholder={
          placeholder ||
          "Write here… select text to format, use toolbar for lists"
        }
      />
    </div>
  );
}

function ToolbarBtn({
  cmd,
  exec,
  title,
  children,
}: {
  cmd: string;
  exec: (cmd: string, val?: string) => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      className="re-tb-btn"
      onMouseDown={(e) => {
        e.preventDefault();
        exec(cmd);
      }}
      title={title}
    >
      {children}
    </button>
  );
}

// ── BLOCK EDITORS ──────────────────────────────────────────────

function ParagraphBlockEditor({
  block,
  onChange,
}: {
  block: ParagraphBlock;
  onChange: (p: Partial<ParagraphBlock>) => void;
}) {
  return (
    <RichEditor
      initialHtml={block.html}
      align={block.align}
      placeholder="Write something… (select text to format, use • / 1. buttons for lists)"
      onHtmlChange={(html) => onChange({ html })}
      onAlignChange={(align) => onChange({ align })}
    />
  );
}

function QuoteBlockEditor({
  block,
  onChange,
}: {
  block: QuoteBlock;
  onChange: (p: Partial<QuoteBlock>) => void;
}) {
  return (
    <div className="be-quote-wrap">
      <RichEditor
        initialHtml={block.html}
        placeholder="Quote text…"
        onHtmlChange={(html) => onChange({ html })}
        minHeight={40}
        className="be-quote-editor"
      />
      <input
        className="be-input"
        value={block.attribution}
        onChange={(e) => onChange({ attribution: e.target.value })}
        placeholder="Attribution (optional) — e.g. Steve Jobs"
      />
    </div>
  );
}

function HeadingBlockEditor({
  block,
  onChange,
}: {
  block: HeadingBlock;
  onChange: (p: Partial<HeadingBlock>) => void;
}) {
  return (
    <div className="be-heading-wrap">
      <select
        className="be-heading-level be-select"
        value={block.level}
        onChange={(e) => onChange({ level: Number(e.target.value) as 2 | 3 })}
      >
        <option value={2}>H2</option>
        <option value={3}>H3</option>
      </select>
      <input
        className={`be-heading-input be-h${block.level}`}
        value={block.text}
        onChange={(e) => onChange({ text: e.target.value })}
        placeholder={`Heading ${block.level}…`}
      />
    </div>
  );
}

function ImageBlockEditor({
  block,
  onChange,
  onUpload,
}: {
  block: ImageBlock;
  onChange: (p: Partial<ImageBlock>) => void;
  onUpload: (id: string, file: File) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div className="be-image-wrap">
      <input
        className="be-input"
        value={block.alt}
        onChange={(e) => onChange({ alt: e.target.value })}
        placeholder="Alt text / image description"
      />
      {!block.url ? (
        <div
          className="be-image-drop"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f?.type.startsWith("image/")) onUpload(block.id, f);
          }}
        >
          {block.uploading ? (
            <div className="be-uploading">
              <SpinnerIcon /> Uploading…
            </div>
          ) : (
            <>
              <div className="be-drop-icon">
                <ImageUploadIcon />
              </div>
              <p className="be-drop-text">
                Drop image or <span className="be-link">browse</span>
              </p>
              <p className="be-drop-sub">JPG, PNG, WebP · max 8 MB</p>
              <div className="be-drop-divider">
                <span>or paste URL below</span>
              </div>
              <input
                className="be-input"
                style={{ width: "100%", marginTop: 4 }}
                placeholder="https://example.com/image.jpg"
                onClick={(e) => e.stopPropagation()}
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (v) onChange({ url: v });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const v = (e.target as HTMLInputElement).value.trim();
                    if (v) onChange({ url: v });
                  }
                }}
              />
            </>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUpload(block.id, f);
            }}
          />
        </div>
      ) : (
        <div className="be-image-preview-wrap">
          <img
            src={block.url}
            alt={block.alt || "preview"}
            className="be-image-preview"
          />
          <div className="be-image-actions">
            <button
              className="be-action-btn"
              onClick={() => fileRef.current?.click()}
            >
              <SwapIcon /> Replace
            </button>
            <button
              className="be-action-btn be-action-danger"
              onClick={() => onChange({ url: "", alt: "", caption: "" })}
            >
              <TrashSmIcon /> Remove
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUpload(block.id, f);
            }}
          />
        </div>
      )}
      <input
        className="be-input"
        value={block.caption}
        onChange={(e) => onChange({ caption: e.target.value })}
        placeholder="Caption (optional)"
      />
    </div>
  );
}

function CodeBlockEditor({
  block,
  onChange,
}: {
  block: CodeBlock;
  onChange: (p: Partial<CodeBlock>) => void;
}) {
  return (
    <div className="be-code-wrap">
      <div className="be-code-header">
        <div className="be-code-dots">
          <span />
          <span />
          <span />
        </div>
        <select
          className="be-code-lang be-select"
          value={block.language}
          onChange={(e) => onChange({ language: e.target.value })}
        >
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <span className="be-code-hint">Syntax highlighted on public page</span>
      </div>
      <textarea
        className="be-code-ta"
        value={block.code}
        onChange={(e) => onChange({ code: e.target.value })}
        placeholder={`// ${block.language} code…`}
        spellCheck={false}
        onKeyDown={(e) => {
          if (e.key === "Tab") {
            e.preventDefault();
            const ta = e.target as HTMLTextAreaElement;
            const s = ta.selectionStart,
              end = ta.selectionEnd;
            onChange({
              code: ta.value.substring(0, s) + "  " + ta.value.substring(end),
            });
            setTimeout(() => {
              ta.selectionStart = ta.selectionEnd = s + 2;
            }, 0);
          }
        }}
      />
    </div>
  );
}
// ── BLOCK WRAPPER ──────────────────────────────────────────────

const BLOCK_MENU_ITEMS: {
  type: BlockType;
  label: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    type: "paragraph",
    label: "Paragraph",
    desc: "Rich text with formatting",
    icon: <ParagraphIcon />,
  },
  {
    type: "heading",
    label: "Heading",
    desc: "H2 or H3 section title",
    icon: <HeadingMenuIcon />,
  },
  {
    type: "quote",
    label: "Blockquote",
    desc: "Highlighted quote",
    icon: <QuoteMenuIcon />,
  },
  {
    type: "image",
    label: "Image",
    desc: "Upload or paste URL",
    icon: <ImageMenuIcon />,
  },
  {
    type: "code",
    label: "Code Block",
    desc: "Syntax highlighted code",
    icon: <CodeMenuIcon />,
  },
  {
    type: "divider",
    label: "Divider",
    desc: "Visual section break",
    icon: <DividerMenuIcon />,
  },
];

function BlockWrapper({
  block,
  index,
  total,
  children,
  onMove,
  onRemove,
  onAddAfter,
}: {
  block: Block;
  index: number;
  total: number;
  children: React.ReactNode;
  onMove: (id: string, dir: "up" | "down") => void;
  onRemove: (id: string) => void;
  onAddAfter: (id: string, type: BlockType) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        e.target !== btnRef.current
      )
        setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const typeLabels: Record<BlockType, string> = {
    paragraph: "TEXT",
    heading: "HEAD",
    image: "IMG",
    code: "CODE",
    divider: "DIV",
    quote: "QUOTE",
  };

  return (
    <div className="be-block">
      <div className="be-block-bar">
        <span className="be-block-tag">{typeLabels[block.type]}</span>
        <div className="be-block-btns">
          <button
            className="be-bar-btn"
            disabled={index === 0}
            onClick={() => onMove(block.id, "up")}
            title="Move up"
          >
            ↑
          </button>
          <button
            className="be-bar-btn"
            disabled={index === total - 1}
            onClick={() => onMove(block.id, "down")}
            title="Move down"
          >
            ↓
          </button>
          <button
            className="be-bar-btn be-bar-del"
            disabled={total === 1}
            onClick={() => onRemove(block.id)}
            title="Remove block"
          >
            ✕
          </button>
        </div>
      </div>
      <div className="be-block-body">{children}</div>
      <div className="be-add-row">
        <div className="be-add-line" />
        <div className="be-add-btn-wrap">
          <button
            ref={btnRef}
            className="be-add-btn"
            onClick={() => setMenuOpen((v) => !v)}
          >
            + Add Block
          </button>
          {menuOpen && (
            <div ref={menuRef} className="be-add-menu">
              {BLOCK_MENU_ITEMS.map((m) => (
                <button
                  key={m.type}
                  className="be-menu-item"
                  onClick={() => {
                    onAddAfter(block.id, m.type);
                    setMenuOpen(false);
                  }}
                >
                  <span className="be-menu-icon">{m.icon}</span>
                  <span className="be-menu-text">
                    <strong>{m.label}</strong>
                    <span>{m.desc}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="be-add-line" />
      </div>
    </div>
  );
}

// ── MODAL ──────────────────────────────────────────────────────

const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  category: "Tutorial",
  tags: [] as string[],
  readTime: "",
  coverImage: "",
  authorName: "",
  authorTitle: "",
  authorAvatar: "",
  metaTitle: "",
  metaDescription: "",
  featured: false,
  published: false,
};

function BlogModal({
  post,
  onClose,
  onSave,
  isSaving,
}: {
  post: BlogPost | null;
  onClose: () => void;
  onSave: (data: Partial<BlogPost>) => void;
  isSaving: boolean;
}) {
  const isEdit = !!post;
  const [form, setForm] = useState(
    isEdit
      ? {
          title: post.title ?? "",
          slug: post.slug ?? "",
          excerpt: post.excerpt ?? "",
          category: post.category ?? "Tutorial",
          tags: Array.isArray(post.tags) ? post.tags : [],
          readTime: post.readTime ?? "",
          coverImage: (post as any).coverImage ?? "",
          authorName: (post as any).authorName ?? "",
          authorTitle: (post as any).authorTitle ?? "",
          authorAvatar: (post as any).authorAvatar ?? "",
          metaTitle: (post as any).metaTitle ?? "",
          metaDescription: (post as any).metaDescription ?? "",
          featured: post.featured ?? false,
          published: post.published ?? false,
        }
      : { ...EMPTY_FORM },
  );
  const [tagsInput, setTagsInput] = useState(
    isEdit && Array.isArray(post?.tags) ? post!.tags.join(", ") : "",
  );
  const [tab, setTab] = useState<"basic" | "content" | "seo">("basic");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [blocks, setBlocks] = useState<Block[]>(() =>
    contentToBlocks(isEdit ? (post!.content ?? "") : ""),
  );
  const coverFileRef = useRef<HTMLInputElement>(null);
  const [coverUploading, setCoverUploading] = useState(false);

  const set = (key: keyof typeof EMPTY_FORM, val: unknown) => {
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key])
      setErrors((e) => {
        const n = { ...e };
        delete n[key];
        return n;
      });
  };

  const updateBlock = useCallback((id: string, patch: Partial<Block>) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? ({ ...b, ...patch } as Block) : b)),
    );
  }, []);

  const moveBlock = (id: string, dir: "up" | "down") => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      if (idx < 0) return prev;
      const next = [...prev];
      const swap = dir === "up" ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
  };

  const removeBlock = (id: string) =>
    setBlocks((prev) =>
      prev.length > 1 ? prev.filter((b) => b.id !== id) : prev,
    );
  const addBlockAfter = (id: string, type: BlockType) => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      const next = [...prev];
      next.splice(idx + 1, 0, makeBlock(type));
      return next;
    });
  };

  const handleImageUpload = async (blockId: string, file: File) => {
    updateBlock(blockId, { uploading: true } as any);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await api.post<{ success: boolean; data: { url: string } }>(
        "/upload/blog-image",
        fd,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      if (res.data.success)
        updateBlock(blockId, {
          url: res.data.data.url,
          uploading: false,
        } as any);
    } catch {
      updateBlock(blockId, { uploading: false } as any);
    }
  };

  const handleCoverUpload = async (file: File) => {
    setCoverUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await api.post<{ success: boolean; data: { url: string } }>(
        "/upload/blog-image",
        fd,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      if (res.data.success) set("coverImage", res.data.data.url);
    } catch {}
    setCoverUploading(false);
  };

  const wordCount = blocks.reduce((acc, b) => {
    if (b.type === "paragraph" || b.type === "quote")
      return (
        acc +
        b.html
          .replace(/<[^>]+>/g, " ")
          .replace(/&\w+;/g, " ")
          .trim()
          .split(/\s+/)
          .filter(Boolean).length
      );
    if (b.type === "code") return acc + b.code.trim().split(/\s+/).length;
    return acc;
  }, 0);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title?.trim()) e.title = "Title is required";
    if (!blocksToContent(blocks).trim())
      e.content = "At least one block with content is required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      if (e.content && !e.title) setTab("content");
      return;
    }
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    onSave({
      ...form,
      tags,
      content: blocksToContent(blocks),
      sectionImages: blocksToSectionImages(blocks),
    } as any);
  };

  return (
    <div
      className="m-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="m-panel">
        <div className="m-header">
          <div className="m-header-left">
            <button className="m-back-btn" onClick={onClose} title="Close">
              <BackIcon />
            </button>
            <div>
              <h2 className="m-title">{isEdit ? "Edit Post" : "New Post"}</h2>
              <span className="m-meta">
                {wordCount.toLocaleString()} words · {blocks.length} block
                {blocks.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
          <div className="m-header-right">
            <div
              className={`m-status-dot ${form.published ? "published" : "draft"}`}
            >
              {form.published ? "● Published" : "○ Draft"}
            </div>
            <button
              className="m-save-btn"
              onClick={handleSubmit}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <SpinnerIcon /> Saving…
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Create Post"
              )}
            </button>
          </div>
        </div>

        <div className="m-tabs">
          {(["basic", "content", "seo"] as const).map((t) => (
            <button
              key={t}
              className={`m-tab${tab === t ? " active" : ""}`}
              onClick={() => setTab(t)}
            >
              <span>
                {t === "basic"
                  ? "Basic Info"
                  : t === "content"
                    ? "Content"
                    : "SEO & Meta"}
              </span>
              {(t === "basic" && errors.title) ||
              (t === "content" && errors.content) ? (
                <span className="m-tab-dot" />
              ) : null}
            </button>
          ))}
        </div>

        <div className="m-body">
          {tab === "basic" && (
            <div className="m-form">
              <div className="m-field m-full">
                <label className="m-label">
                  Title <span className="m-req">*</span>
                </label>
                <input
                  className={`m-input${errors.title ? " m-input-err" : ""}`}
                  value={form.title}
                  onChange={(e) => {
                    set("title", e.target.value);
                    if (!isEdit || !form.slug)
                      set("slug", slugify(e.target.value));
                  }}
                  placeholder="My awesome post…"
                />
                {errors.title && <span className="m-err">{errors.title}</span>}
              </div>
              <div className="m-field">
                <label className="m-label">Slug</label>
                <input
                  className="m-input"
                  value={form.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  placeholder="auto-generated"
                />
                <span className="m-hint">
                  /blog/{form.slug || "auto-generated"}
                </span>
              </div>
              <div className="m-field">
                <label className="m-label">Category</label>
                <select
                  className="m-input m-select"
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="m-field m-full">
                <label className="m-label">
                  Excerpt{" "}
                  <span className="m-hint-inline">
                    — shown in blog listings
                  </span>
                </label>
                <textarea
                  className="m-input m-textarea"
                  rows={3}
                  value={form.excerpt}
                  onChange={(e) => set("excerpt", e.target.value)}
                  placeholder="Short description…"
                  maxLength={300}
                />
                <span className="m-hint">{form.excerpt.length}/300</span>
              </div>
              <div className="m-field">
                <label className="m-label">Tags</label>
                <input
                  className="m-input"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Next.js, TypeScript, React"
                />
                <span className="m-hint">Comma-separated</span>
              </div>
              <div className="m-field">
                <label className="m-label">Read Time</label>
                <input
                  className="m-input"
                  value={form.readTime}
                  onChange={(e) => set("readTime", e.target.value)}
                  placeholder="5 min read (auto if blank)"
                />
              </div>
              <div className="m-field m-full">
                <label className="m-label">Cover Image</label>
                <div className="m-cover-row">
                  <input
                    className="m-input"
                    style={{ flex: 1, minWidth: 0 }}
                    value={form.coverImage}
                    onChange={(e) => set("coverImage", e.target.value)}
                    placeholder="https://…"
                  />
                  <button
                    className="m-upload-btn"
                    onClick={() => coverFileRef.current?.click()}
                    disabled={coverUploading}
                  >
                    {coverUploading ? <SpinnerIcon /> : <UploadIcon />}
                    <span>Upload</span>
                  </button>
                  <input
                    ref={coverFileRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleCoverUpload(f);
                    }}
                  />
                </div>
                {form.coverImage && (
                  <div className="m-cover-preview">
                    <img
                      src={form.coverImage}
                      alt="cover"
                      className="m-cover-img"
                    />
                    <button
                      className="m-cover-remove"
                      onClick={() => set("coverImage", "")}
                    >
                      ✕ Remove
                    </button>
                  </div>
                )}
              </div>
              <div className="m-divider-label m-full">
                <span>Author Overrides</span>
              </div>
              <div className="m-field">
                <label className="m-label">Author Name</label>
                <input
                  className="m-input"
                  value={form.authorName}
                  onChange={(e) => set("authorName", e.target.value)}
                  placeholder="Leave blank to use profile"
                />
              </div>
              <div className="m-field">
                <label className="m-label">Author Title</label>
                <input
                  className="m-input"
                  value={form.authorTitle}
                  onChange={(e) => set("authorTitle", e.target.value)}
                  placeholder="Leave blank to use profile"
                />
              </div>
              <div className="m-field m-full">
                <label className="m-label">Author Avatar URL</label>
                <input
                  className="m-input"
                  value={form.authorAvatar}
                  onChange={(e) => set("authorAvatar", e.target.value)}
                  placeholder="Leave blank to use profile"
                />
              </div>
              <div className="m-toggles m-full">
                <label
                  className="m-toggle-row"
                  onClick={() => set("featured", !form.featured)}
                >
                  <div className={`m-toggle ${form.featured ? "on" : ""}`}>
                    <div className="m-thumb" />
                  </div>
                  <div>
                    <span className="m-toggle-label">Featured</span>
                    <span className="m-toggle-desc">
                      Show in featured hero section
                    </span>
                  </div>
                </label>
                <label
                  className="m-toggle-row"
                  onClick={() => set("published", !form.published)}
                >
                  <div className={`m-toggle ${form.published ? "on" : ""}`}>
                    <div className="m-thumb" />
                  </div>
                  <div>
                    <span className="m-toggle-label">Published</span>
                    <span className="m-toggle-desc">
                      Visible to public visitors
                    </span>
                  </div>
                </label>
              </div>
            </div>
          )}

          {tab === "content" && (
            <div className="be-editor">
              {errors.content && (
                <div className="m-err-banner">{errors.content}</div>
              )}
              <div className="be-tips">
                <span>
                  💡 <strong>Select text</strong> to format · <strong>•</strong>{" "}
                  / <strong>1.</strong> toolbar buttons for lists
                </span>
                <span>·</span>
                <span>
                  <strong>Tab</strong> = indent
                </span>
                <span>·</span>
                <span>
                  <strong>⌘K</strong> = link
                </span>
              </div>
              {blocks.map((block, index) => (
                <BlockWrapper
                  key={block.id}
                  block={block}
                  index={index}
                  total={blocks.length}
                  onMove={moveBlock}
                  onRemove={removeBlock}
                  onAddAfter={addBlockAfter}
                >
                  {block.type === "paragraph" && (
                    <ParagraphBlockEditor
                      block={block}
                      onChange={(p) => updateBlock(block.id, p)}
                    />
                  )}
                  {block.type === "quote" && (
                    <QuoteBlockEditor
                      block={block}
                      onChange={(p) => updateBlock(block.id, p)}
                    />
                  )}
                  {block.type === "heading" && (
                    <HeadingBlockEditor
                      block={block}
                      onChange={(p) => updateBlock(block.id, p)}
                    />
                  )}
                  {block.type === "image" && (
                    <ImageBlockEditor
                      block={block}
                      onChange={(p) => updateBlock(block.id, p)}
                      onUpload={handleImageUpload}
                    />
                  )}
                  {block.type === "code" && (
                    <CodeBlockEditor
                      block={block}
                      onChange={(p) => updateBlock(block.id, p)}
                    />
                  )}
                  {block.type === "divider" && (
                    <div className="be-divider-preview">
                      <div className="be-divider-line" />
                      <span className="be-divider-label">
                        — section divider —
                      </span>
                    </div>
                  )}
                </BlockWrapper>
              ))}
            </div>
          )}

          {tab === "seo" && (
            <div className="m-form">
              <div className="m-field m-full">
                <label className="m-label">Meta Title</label>
                <input
                  className="m-input"
                  value={form.metaTitle}
                  onChange={(e) => set("metaTitle", e.target.value)}
                  placeholder="Defaults to post title"
                  maxLength={70}
                />
                <span className="m-hint">
                  {form.metaTitle.length}/70 · Recommended: 50–60 chars
                </span>
              </div>
              <div className="m-field m-full">
                <label className="m-label">Meta Description</label>
                <textarea
                  className="m-input m-textarea"
                  rows={3}
                  value={form.metaDescription}
                  onChange={(e) => set("metaDescription", e.target.value)}
                  placeholder="Defaults to excerpt"
                  maxLength={160}
                />
                <span className="m-hint">
                  {form.metaDescription.length}/160 · Recommended: 120–160 chars
                </span>
              </div>
              <div className="m-field m-full">
                <label className="m-label">Search Preview</label>
                <div className="m-seo-card">
                  <p className="m-seo-url">
                    yoursite.com › blog › {form.slug || "post-slug"}
                  </p>
                  <p className="m-seo-title">
                    {form.metaTitle || form.title || "Page title"}
                  </p>
                  <p className="m-seo-desc">
                    {form.metaDescription ||
                      form.excerpt ||
                      "Page description will appear here…"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
// ── DELETE DIALOG ──────────────────────────────────────────────

function DeleteConfirm({
  post,
  onClose,
  onConfirm,
  isDeleting,
}: {
  post: BlogPost;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}) {
  return (
    <div
      className="m-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="del-dialog">
        <div className="del-icon">🗑️</div>
        <h3 className="del-title">Delete Post?</h3>
        <p className="del-body">
          This will permanently delete <strong>"{post.title}"</strong>. This
          action cannot be undone.
        </p>
        <div className="del-actions">
          <button
            className="del-cancel"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            className="del-confirm"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <SpinnerIcon /> Deleting…
              </>
            ) : (
              "Delete Post"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── POST CARD ──────────────────────────────────────────────────

function PostCard({
  post,
  onEdit,
  onDelete,
  onTogglePublish,
}: {
  post: BlogPost;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
}) {
  const cc = getCatColor(post.category);
  return (
    <div className="pc">
      <div
        className="pc-thumb"
        style={{
          background: (post as any).coverImage
            ? `url(${(post as any).coverImage}) center/cover no-repeat`
            : `linear-gradient(135deg, var(--bg-elevated) 0%, var(--bg-card) 100%)`,
        }}
      >
        {!(post as any).coverImage && (
          <div className="pc-thumb-placeholder">
            <FileTextIcon />
          </div>
        )}
      </div>
      <div className="pc-body">
        <div className="pc-badges">
          <span
            className="pc-cat"
            style={{
              color: cc,
              background: `${cc}18`,
              border: `1px solid ${cc}28`,
            }}
          >
            {post.category}
          </span>
          {post.featured && (
            <span className="pc-badge pc-featured">⭐ Featured</span>
          )}
          <span
            className={`pc-badge ${post.published ? "pc-published" : "pc-draft"}`}
          >
            {post.published ? "● Published" : "○ Draft"}
          </span>
        </div>
        <h3 className="pc-title">{post.title}</h3>
        {post.excerpt && <p className="pc-excerpt">{post.excerpt}</p>}
        <div className="pc-meta">
          <span>
            <ClockIcon /> {post.readTime || "—"}
          </span>
          <span>
            <EyeIcon /> {((post as any).views ?? 0).toLocaleString()}
          </span>
          <span>
            <HeartIcon /> {(post as any).likes ?? 0}
          </span>
          {post.tags.slice(0, 2).map((t) => (
            <span key={t} className="pc-tag">
              {t}
            </span>
          ))}
          <span className="pc-date">
            {formatDate((post as any).publishedAt ?? post.createdAt)}
          </span>
        </div>
      </div>
      <div className="pc-actions">
        <button
          className={`pc-pub-btn ${post.published ? "unpub" : "pub"}`}
          onClick={onTogglePublish}
        >
          {post.published ? "Unpublish" : "Publish"}
        </button>
        <button className="pc-icon-btn" onClick={onEdit} title="Edit">
          <EditIcon />
        </button>
        <button
          className="pc-icon-btn pc-del-btn"
          onClick={onDelete}
          title="Delete"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}

// ── MAIN PAGE ──────────────────────────────────────────────────

export default function AdminBlog() {
  const { data: posts = [], isLoading } = useAdminBlogs();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const createMutation = useCreateBlogPost();
  const updateMutation = useUpdateBlogPost();
  const deleteMutation = useDeleteBlogPost();
  const { t: toast, show } = useToast();

  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [isNewPost, setIsNewPost] = useState(false);
  const [deletePost, setDeletePost] = useState<BlogPost | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "published" | "draft"
  >("all");
  const [filterCat, setFilterCat] = useState("All");

  const openNew = () => {
    setEditingPost(null);
    setIsNewPost(true);
  };
  const openEdit = (post: BlogPost) => {
    setEditingPost(post);
    setIsNewPost(false);
  };
  const closeModal = () => {
    setEditingPost(null);
    setIsNewPost(false);
  };

  const filtered = posts.filter((p) => {
    if (filterStatus === "published" && !p.published) return false;
    if (filterStatus === "draft" && p.published) return false;
    if (filterCat !== "All" && p.category !== filterCat) return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !p.title.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });

  const stats = {
    total: posts.length,
    published: posts.filter((p) => p.published).length,
    draft: posts.filter((p) => !p.published).length,
    featured: posts.filter((p) => p.featured).length,
    totalViews: posts.reduce((a, p) => a + ((p as any).views ?? 0), 0),
  };

  async function handleSave(data: Partial<BlogPost>) {
    try {
      if (isNewPost) {
        await createMutation.mutateAsync(data);
        show("Post created!");
      } else if (editingPost) {
        await updateMutation.mutateAsync({ id: editingPost.id, data });
        show("Post saved!");
      }
      closeModal();
    } catch {
      show("Failed to save post", false);
    }
  }

  async function handleDelete() {
    if (!deletePost) return;
    await deleteMutation.mutateAsync(deletePost.id);
    setDeletePost(null);
    show("Post deleted");
  }

  async function handleTogglePublish(post: BlogPost) {
    await updateMutation.mutateAsync({
      id: post.id,
      data: { published: !post.published },
    });
    show(post.published ? "Post unpublished" : "Post published!");
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const isDeleting = deleteMutation.isPending;
  const blogVisible = (profile as any)?.showBlog !== false;

  return (
    <>
      <style>{CSS}</style>
      <div className="ab">
        {toast && (
          <div
            className={`ab-toast ${toast.ok ? "ab-toast-ok" : "ab-toast-err"}`}
          >
            {toast.msg}
          </div>
        )}

        <div className="ab-header">
          <div className="ab-header-text">
            <h1 className="ab-h1">Blog Posts</h1>
            <p className="ab-sub">Create and manage your articles</p>
          </div>
          <div className="ab-header-actions">
            <button
              className={`ab-vis-btn ${blogVisible ? "vis-on" : "vis-off"}`}
              onClick={async () => {
                await updateProfile.mutateAsync({
                  showBlog: !blogVisible,
                } as any);
                show(
                  blogVisible ? "Blog section hidden" : "Blog section visible",
                );
              }}
            >
              {blogVisible ? (
                <>
                  <EyeIcon /> Visible
                </>
              ) : (
                <>
                  <EyeOffIcon /> Hidden
                </>
              )}
            </button>
            <button className="ab-new-btn" onClick={openNew}>
              <PlusIcon /> <span>New Post</span>
            </button>
          </div>
        </div>

        <div className="ab-stats">
          {[
            {
              label: "Total",
              value: stats.total,
              icon: "📝",
              color: "#818cf8",
            },
            {
              label: "Published",
              value: stats.published,
              icon: "✅",
              color: "#22c55e",
            },
            {
              label: "Drafts",
              value: stats.draft,
              icon: "📋",
              color: "#94a3b8",
            },
            {
              label: "Featured",
              value: stats.featured,
              icon: "⭐",
              color: "#f59e0b",
            },
            {
              label: "Views",
              value: stats.totalViews.toLocaleString(),
              icon: "👁️",
              color: "#38bdf8",
            },
          ].map((s) => (
            <div key={s.label} className="ab-stat">
              <span className="ab-stat-icon">{s.icon}</span>
              <span className="ab-stat-val" style={{ color: s.color }}>
                {s.value}
              </span>
              <span className="ab-stat-lbl">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="ab-filters">
          <div className="ab-search">
            <SearchIcon />
            <input
              className="ab-search-input"
              placeholder="Search posts…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="ab-filter-row">
            <div className="ab-pills">
              {(["all", "published", "draft"] as const).map((s) => (
                <button
                  key={s}
                  className={`ab-pill${filterStatus === s ? " ab-pill-on" : ""}`}
                  onClick={() => setFilterStatus(s)}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
            <div className="ab-filter-right">
              <select
                className="ab-select"
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className="ab-count">
                {filtered.length} post{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="ab-list">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="pc pc-skeleton">
                <div className="pc-thumb sk" />
                <div className="pc-body">
                  <div
                    className="sk"
                    style={{ width: "20%", height: 18, borderRadius: 99 }}
                  />
                  <div
                    className="sk"
                    style={{
                      width: "65%",
                      height: 20,
                      borderRadius: 6,
                      marginTop: 8,
                    }}
                  />
                  <div
                    className="sk"
                    style={{
                      width: "45%",
                      height: 14,
                      borderRadius: 4,
                      marginTop: 8,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="ab-empty">
            <span className="ab-empty-icon">📭</span>
            <p className="ab-empty-text">
              {posts.length === 0
                ? "No blog posts yet. Write your first one!"
                : "No posts match your filters."}
            </p>
            {posts.length === 0 && (
              <button className="ab-new-btn" onClick={openNew}>
                <PlusIcon /> Create First Post
              </button>
            )}
          </div>
        ) : (
          <div className="ab-list">
            {filtered.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onEdit={() => openEdit(post)}
                onDelete={() => setDeletePost(post)}
                onTogglePublish={() => handleTogglePublish(post)}
              />
            ))}
          </div>
        )}

        {(isNewPost || editingPost) && (
          <BlogModal
            post={editingPost}
            onClose={closeModal}
            onSave={handleSave}
            isSaving={isSaving}
          />
        )}
        {deletePost && (
          <DeleteConfirm
            post={deletePost}
            onClose={() => setDeletePost(null)}
            onConfirm={handleDelete}
            isDeleting={isDeleting}
          />
        )}
      </div>
    </>
  );
}
// ── CSS ────────────────────────────────────────────────────────

const CSS = `
.ab { display: flex; flex-direction: column; gap: 18px; max-width: 1200px; }
.ab-toast { position: fixed; top: calc(var(--nav-height, 56px) + 10px); right: 14px; z-index: 9999; padding: 9px 16px; border-radius: var(--radius-md); border: 1px solid; font-size: 13px; font-weight: 500; font-family: var(--font-sans); animation: ab-fadein 0.2s ease; box-shadow: var(--shadow-md); max-width: calc(100vw - 28px); }
.ab-toast-ok  { background: rgba(34,197,94,0.1);  border-color: rgba(34,197,94,0.3);  color: #22c55e; }
.ab-toast-err { background: rgba(239,68,68,0.1);  border-color: rgba(239,68,68,0.3);  color: #ef4444; }
@keyframes ab-fadein { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }
@keyframes ab-spin   { to { transform: rotate(360deg); } }

.ab-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.ab-h1 { font-size: 20px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; margin: 0; }
.ab-sub { font-size: 13px; color: var(--text-muted); margin: 2px 0 0; }
.ab-header-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.ab-vis-btn { display: inline-flex; align-items: center; gap: 5px; padding: 7px 12px; border-radius: var(--radius-md); font-size: 12px; font-weight: 500; cursor: pointer; font-family: var(--font-sans); border: 1px solid; transition: all 150ms; white-space: nowrap; }
.vis-on  { color: #22c55e; background: rgba(34,197,94,0.08); border-color: rgba(34,197,94,0.25); }
.vis-off { color: var(--text-muted); background: var(--bg-surface); border-color: var(--border-default); }

.ab-new-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: var(--radius-md); font-size: 13px; font-weight: 600; cursor: pointer; font-family: var(--font-sans); border: none; transition: all 150ms; white-space: nowrap; background: var(--accent-primary); color: #fff; }
.ab-new-btn:hover { opacity: 0.88; }

.ab-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
@media (max-width: 600px) { .ab-stats { grid-template-columns: repeat(3, 1fr); } }
.ab-stat { background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-lg); padding: 12px 8px; display: flex; flex-direction: column; align-items: center; gap: 3px; text-align: center; }
.ab-stat-icon { font-size: 18px; }
.ab-stat-val { font-size: 20px; font-weight: 700; font-family: var(--font-mono, monospace); line-height: 1; }
.ab-stat-lbl { font-size: 10px; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.06em; }

.ab-filters { display: flex; flex-direction: column; gap: 8px; }
.ab-search { position: relative; display: flex; align-items: center; }
.ab-search svg { position: absolute; left: 12px; color: var(--text-faint); pointer-events: none; }
.ab-search-input { width: 100%; padding: 8px 12px 8px 38px; background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-md); color: var(--text-primary); font-family: var(--font-sans); font-size: 13px; outline: none; }
.ab-search-input:focus { border-color: var(--accent-primary); }
.ab-filter-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ab-pills { display: flex; gap: 5px; flex: 1; flex-wrap: wrap; }
.ab-pill { padding: 5px 12px; border-radius: 99px; font-size: 12px; font-weight: 500; border: 1px solid var(--border-default); background: var(--bg-surface); color: var(--text-muted); cursor: pointer; font-family: var(--font-sans); transition: all 150ms; }
.ab-pill:hover { background: var(--bg-elevated); color: var(--text-primary); }
.ab-pill-on { background: var(--accent-primary-10, rgba(99,102,241,0.1)); color: var(--accent-primary-h, #818cf8); border-color: var(--accent-primary-20, rgba(99,102,241,0.2)); }
.ab-filter-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; margin-left: auto; }

/* ── selects: dark-themed with custom chevron ── */
.ab-select, .m-select, .be-select {
  -webkit-appearance: none; -moz-appearance: none; appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 10px center; padding-right: 30px !important; cursor: pointer;
}
.ab-select { padding: 6px 30px 6px 10px; border-radius: var(--radius-md); font-size: 12px; border: 1px solid var(--border-default); background-color: var(--bg-card); color: var(--text-secondary); font-family: var(--font-sans); outline: none; min-width: 120px; }
.ab-select:focus { border-color: var(--accent-primary); }
.ab-select:hover { border-color: var(--border-strong); color: var(--text-primary); }
.ab-select option, .m-select option, .be-select option { background-color: #1e293b; color: #e2e8f0; }
.ab-count { font-size: 12px; color: var(--text-faint); white-space: nowrap; }

/* ── post card ── */
.ab-list { display: flex; flex-direction: column; gap: 8px; }
.pc { background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-lg); display: grid; grid-template-columns: 80px 1fr; overflow: hidden; transition: border-color 150ms, box-shadow 150ms; }
.pc:hover { border-color: var(--border-strong); box-shadow: var(--shadow-sm, 0 1px 6px rgba(0,0,0,0.08)); }
@media (min-width: 600px) { .pc { grid-template-columns: 100px 1fr auto; } }
@media (min-width: 900px) { .pc { grid-template-columns: 120px 1fr auto; } }
.pc-thumb { position: relative; overflow: hidden; grid-row: 1 / 3; min-height: 90px; }
@media (min-width: 600px) { .pc-thumb { grid-row: 1; min-height: unset; } }
.pc-thumb-placeholder { width: 100%; height: 100%; min-height: 90px; display: flex; align-items: center; justify-content: center; background: var(--bg-elevated); color: var(--text-faint); }
.pc-body { padding: 12px 12px 8px; min-width: 0; }
@media (min-width: 900px) { .pc-body { padding: 14px 16px; } }
.pc-badges { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; margin-bottom: 5px; }
.pc-cat { font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 99px; }
.pc-badge { font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 99px; }
.pc-featured  { background: rgba(251,191,36,0.12); border: 1px solid rgba(251,191,36,0.25); color: #f59e0b; }
.pc-published { background: rgba(34,197,94,0.1);   border: 1px solid rgba(34,197,94,0.2);  color: #22c55e; }
.pc-draft     { background: var(--bg-elevated); border: 1px solid var(--border-default); color: var(--text-faint); }
.pc-title   { font-size: 14px; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: -0.01em; margin: 0 0 4px; }
.pc-excerpt { font-size: 12px; color: var(--text-muted); margin: 0 0 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pc-meta    { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 11px; color: var(--text-faint); }
.pc-tag     { font-size: 10px; padding: 1px 6px; border-radius: 99px; background: var(--bg-elevated); border: 1px solid var(--border-subtle); color: var(--text-faint); }
.pc-date    { margin-left: auto; font-size: 11px; }
.pc-actions { display: flex; align-items: center; gap: 6px; padding: 8px 12px; border-top: 1px solid var(--border-subtle); grid-column: 1 / -1; }
@media (min-width: 600px) { .pc-actions { grid-column: 3; grid-row: 1; border-top: none; border-left: 1px solid var(--border-subtle); flex-direction: column; justify-content: center; padding: 12px 10px; } }
.pc-pub-btn { flex: 1; padding: 6px 10px; border-radius: var(--radius-md); font-size: 12px; font-weight: 500; cursor: pointer; font-family: var(--font-sans); border: 1px solid; transition: all 150ms; white-space: nowrap; }
@media (min-width: 600px) { .pc-pub-btn { flex: none; width: 90px; text-align: center; } }
.pc-pub-btn.pub   { color: #22c55e; background: rgba(34,197,94,0.08); border-color: rgba(34,197,94,0.25); }
.pc-pub-btn.unpub { color: var(--text-muted); background: var(--bg-surface); border-color: var(--border-default); }
.pc-pub-btn:hover { opacity: 0.8; }
.pc-icon-btn { width: 30px; height: 30px; border-radius: var(--radius-md); border: 1px solid var(--border-default); background: var(--bg-surface); color: var(--text-muted); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 150ms; flex-shrink: 0; }
.pc-icon-btn:hover { background: var(--bg-elevated); color: var(--text-primary); border-color: var(--border-strong); }
.pc-del-btn:hover { color: #ef4444 !important; border-color: rgba(239,68,68,0.35) !important; }

.sk { background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%); background-size: 200% 100%; animation: shimmer 1.5s ease-in-out infinite; border-radius: 4px; }
@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
.ab-empty { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 56px 16px; }
.ab-empty-icon { font-size: 52px; opacity: 0.6; }
.ab-empty-text { font-size: 14px; color: var(--text-muted); text-align: center; }

/* ── MODAL ── */
.m-overlay { position: fixed; inset: 0; z-index: 200; background: rgba(0,0,0,0.6); backdrop-filter: blur(6px); display: flex; align-items: flex-end; justify-content: center; padding: 0; }
@media (min-width: 640px) { .m-overlay { align-items: center; padding: 16px; } }
.m-panel { background: var(--bg-card); border: 1px solid var(--border-default); width: 100%; max-width: 820px; display: flex; flex-direction: column; box-shadow: 0 -4px 40px rgba(0,0,0,0.3); border-radius: 16px 16px 0 0; height: 96dvh; overflow: hidden; }
@media (min-width: 640px) { .m-panel { border-radius: var(--radius-2xl, 16px); height: auto; max-height: calc(100dvh - 32px); } }
.m-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-bottom: 1px solid var(--border-subtle); gap: 10px; flex-shrink: 0; }
@media (min-width: 480px) { .m-header { padding: 14px 20px; } }
.m-header-left  { display: flex; align-items: center; gap: 10px; min-width: 0; }
.m-back-btn { width: 32px; height: 32px; border-radius: var(--radius-md); border: 1px solid var(--border-default); background: var(--bg-surface); color: var(--text-muted); display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; transition: all 150ms; }
.m-back-btn:hover { color: var(--text-primary); border-color: var(--border-strong); }
.m-title { font-size: 15px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; margin: 0; }
@media (min-width: 480px) { .m-title { font-size: 17px; } }
.m-meta { font-size: 11px; color: var(--text-faint); display: block; }
.m-header-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.m-status-dot { font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 99px; border: 1px solid; }
.m-status-dot.published { color: #22c55e; background: rgba(34,197,94,0.1);  border-color: rgba(34,197,94,0.25); }
.m-status-dot.draft     { color: var(--text-faint); background: var(--bg-elevated); border-color: var(--border-default); }
@media (max-width: 400px) { .m-status-dot { display: none; } }
.m-save-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: var(--radius-md); font-size: 13px; font-weight: 600; cursor: pointer; font-family: var(--font-sans); border: none; transition: opacity 150ms; background: var(--accent-primary); color: #fff; white-space: nowrap; }
.m-save-btn:hover { opacity: 0.88; }
.m-save-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.m-tabs { display: flex; border-bottom: 1px solid var(--border-subtle); padding: 0 14px; flex-shrink: 0; overflow-x: auto; }
@media (min-width: 480px) { .m-tabs { padding: 0 20px; } }
.m-tab { display: flex; align-items: center; gap: 6px; padding: 10px 14px; font-size: 13px; font-weight: 500; color: var(--text-muted); background: none; border: none; border-bottom: 2px solid transparent; margin-bottom: -1px; cursor: pointer; font-family: var(--font-sans); transition: color 150ms; white-space: nowrap; }
.m-tab:hover { color: var(--text-primary); }
.m-tab.active { color: var(--accent-primary-h, #818cf8); border-bottom-color: var(--accent-primary); }
.m-tab-dot { width: 6px; height: 6px; border-radius: 50%; background: #ef4444; }
.m-body { flex: 1; overflow-y: auto; padding: 16px 14px; -webkit-overflow-scrolling: touch; }
@media (min-width: 480px) { .m-body { padding: 20px; } }

/* ── form ── */
.m-form { display: grid; grid-template-columns: 1fr; gap: 14px; }
@media (min-width: 520px) { .m-form { grid-template-columns: 1fr 1fr; } }
.m-full { grid-column: 1 / -1; }
.m-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.m-label { font-size: 12px; font-weight: 600; color: var(--text-secondary); letter-spacing: 0.01em; }
.m-req { color: #ef4444; }
.m-hint { font-size: 11px; color: var(--text-faint); }
.m-hint-inline { font-weight: 400; color: var(--text-faint); }
.m-err { font-size: 11px; color: #ef4444; }
.m-err-banner { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); border-radius: var(--radius-md); padding: 8px 12px; font-size: 12px; color: #ef4444; margin-bottom: 12px; }
.m-input { width: 100%; padding: 8px 11px; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: var(--radius-md); color: var(--text-primary); font-family: var(--font-sans); font-size: 13px; outline: none; transition: border-color 150ms; box-sizing: border-box; }
.m-input:focus { border-color: var(--accent-primary); box-shadow: 0 0 0 3px var(--accent-primary-10, rgba(99,102,241,0.1)); }
.m-input-err { border-color: rgba(239,68,68,0.5) !important; }
.m-textarea { resize: vertical; min-height: 80px; }
.m-select { background-color: var(--bg-surface) !important; color: var(--text-primary) !important; padding: 8px 32px 8px 11px !important; }
.m-select:focus { border-color: var(--accent-primary); box-shadow: 0 0 0 3px var(--accent-primary-10, rgba(99,102,241,0.1)); }
.m-cover-row { display: flex; gap: 8px; align-items: center; }
.m-upload-btn { display: inline-flex; align-items: center; gap: 5px; padding: 8px 12px; border-radius: var(--radius-md); font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap; font-family: var(--font-sans); border: 1px solid var(--border-default); background: var(--bg-surface); color: var(--text-secondary); transition: all 150ms; flex-shrink: 0; }
.m-upload-btn:hover { background: var(--bg-elevated); color: var(--text-primary); }
.m-cover-preview { margin-top: 6px; position: relative; display: inline-block; width: 100%; }
.m-cover-img { width: 100%; max-height: 130px; object-fit: cover; border-radius: var(--radius-md); border: 1px solid var(--border-default); display: block; }
.m-cover-remove { position: absolute; top: 6px; right: 6px; background: rgba(0,0,0,0.55); color: #fff; border: none; border-radius: 5px; font-size: 11px; padding: 3px 8px; cursor: pointer; font-family: var(--font-sans); transition: background 150ms; }
.m-cover-remove:hover { background: rgba(239,68,68,0.8); }
.m-divider-label { display: flex; align-items: center; gap: 10px; font-size: 11px; font-weight: 600; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.07em; }
.m-divider-label::before, .m-divider-label::after { content: ""; flex: 1; height: 1px; background: var(--border-subtle); }
.m-toggles { display: flex; flex-direction: column; gap: 10px; }
@media (min-width: 400px) { .m-toggles { flex-direction: row; gap: 20px; } }
.m-toggle-row { display: flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; }
.m-toggle { width: 38px; height: 22px; border-radius: 99px; flex-shrink: 0; background: var(--bg-elevated); border: 1px solid var(--border-default); position: relative; transition: background 200ms, border-color 200ms; }
.m-toggle.on { background: var(--accent-primary); border-color: var(--accent-primary); }
.m-thumb { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--text-faint); transition: left 200ms, background 200ms; }
.m-toggle.on .m-thumb { left: 18px; background: #fff; }
.m-toggle-label { font-size: 13px; font-weight: 500; color: var(--text-primary); }
.m-toggle-desc  { font-size: 11px; color: var(--text-faint); display: block; }
.m-seo-card { background: var(--bg-page, var(--bg-surface)); border: 1px solid var(--border-default); border-radius: var(--radius-md); padding: 14px 16px; }
.m-seo-url   { font-size: 12px; color: #34a853; margin: 0 0 3px; word-break: break-all; }
.m-seo-title { font-size: 16px; color: #1a0dab; margin: 0 0 5px; }
.dark .m-seo-title { color: #8ab4f8; }
.m-seo-desc  { font-size: 13px; color: var(--text-muted); margin: 0; line-height: 1.5; }

/* ── BLOCK EDITOR ── */
.be-editor { display: flex; flex-direction: column; }
.be-tips { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 10px; background: var(--bg-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); font-size: 11px; color: var(--text-faint); margin-bottom: 12px; }
.be-tips strong { color: var(--text-muted); }
.be-block { border: 1px solid var(--border-subtle); border-radius: var(--radius-md); margin-bottom: 10px; overflow: visible; background: var(--bg-surface); transition: border-color 150ms, box-shadow 150ms; }
.be-block:focus-within { border-color: var(--accent-primary); box-shadow: 0 0 0 2px var(--accent-primary-10, rgba(99,102,241,0.08)); }
.be-block-bar { display: flex; align-items: center; justify-content: space-between; padding: 5px 10px; background: var(--bg-elevated); border-bottom: 1px solid var(--border-subtle); border-radius: var(--radius-md) var(--radius-md) 0 0; }
.be-block-tag { font-size: 9px; font-weight: 700; letter-spacing: 0.08em; color: var(--text-faint); background: var(--bg-card); border: 1px solid var(--border-default); border-radius: 4px; padding: 2px 7px; }
.be-block-btns { display: flex; gap: 4px; }
.be-bar-btn { width: 26px; height: 26px; border-radius: 5px; border: 1px solid var(--border-default); background: var(--bg-card); color: var(--text-faint); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 12px; transition: all 120ms; }
.be-bar-btn:hover:not(:disabled) { background: var(--bg-elevated); color: var(--text-primary); }
.be-bar-btn:disabled { opacity: 0.25; cursor: not-allowed; }
.be-bar-del:hover:not(:disabled) { color: #ef4444 !important; border-color: rgba(239,68,68,0.35) !important; }
.be-block-body { padding: 10px; }

/* add-block row */
.be-add-row { display: flex; align-items: center; gap: 8px; padding: 6px 10px 8px; }
.be-add-line { flex: 1; height: 1px; background: var(--border-subtle); }
.be-add-btn-wrap { position: relative; display: flex; align-items: center; justify-content: center; }
.be-add-btn { font-size: 11px; font-weight: 500; padding: 4px 13px; border-radius: 99px; cursor: pointer; font-family: var(--font-sans); color: var(--accent-primary-h, #818cf8); background: var(--accent-primary-10, rgba(99,102,241,0.08)); border: 1px solid var(--accent-primary-20, rgba(99,102,241,0.2)); transition: all 120ms; white-space: nowrap; }
.be-add-btn:hover { background: var(--accent-primary-15, rgba(99,102,241,0.15)); }
.be-add-menu { position: absolute; top: calc(100% + 6px); left: 50%; transform: translateX(-50%); background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-md); box-shadow: 0 8px 32px rgba(0,0,0,0.35); z-index: 9999; min-width: 230px; overflow: hidden; }
.be-menu-item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px 14px; font-size: 13px; color: var(--text-secondary); background: none; border: none; cursor: pointer; font-family: var(--font-sans); transition: background 120ms; text-align: left; }
.be-menu-item:hover { background: var(--bg-elevated); color: var(--text-primary); }
.be-menu-icon { width: 28px; height: 28px; border-radius: 6px; background: var(--bg-elevated); display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--text-muted); }
.be-menu-text { display: flex; flex-direction: column; gap: 1px; }
.be-menu-text strong { font-size: 12px; font-weight: 600; color: var(--text-primary); }
.be-menu-text span { font-size: 11px; color: var(--text-faint); }

/* ── Rich Editor ── */
.re-wrap { border: 1px solid var(--border-default); border-radius: var(--radius-md); overflow: hidden; background: var(--bg-card); transition: border-color 150ms, box-shadow 150ms; }
.re-wrap:focus-within { border-color: var(--accent-primary); box-shadow: 0 0 0 3px var(--accent-primary-10, rgba(99,102,241,0.1)); }
.re-toolbar { display: flex; align-items: center; gap: 2px; padding: 5px 8px; background: var(--bg-elevated); border-bottom: 1px solid var(--border-subtle); flex-wrap: wrap; }
.re-tb-group { display: flex; align-items: center; gap: 1px; }
.re-tb-sep { width: 1px; height: 16px; background: var(--border-default); margin: 0 4px; flex-shrink: 0; }
.re-tb-btn { width: 28px; height: 26px; border-radius: 5px; border: 1px solid transparent; background: none; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; justify-content: center; font-family: var(--font-sans); transition: all 120ms; }
.re-tb-btn:hover { background: var(--bg-card); color: var(--text-primary); border-color: var(--border-default); }
.re-tb-btn.active { background: var(--accent-primary-15, rgba(99,102,241,0.12)); color: var(--accent-primary-h, #818cf8); border-color: var(--accent-primary-20, rgba(99,102,241,0.2)); }
.re-link-dialog { display: flex; align-items: center; gap: 6px; padding: 6px 8px; background: var(--bg-page, var(--bg-surface)); border-bottom: 1px solid var(--border-default); }
.re-link-input { flex: 1; padding: 5px 9px; border-radius: 5px; border: 1px solid var(--border-default); background: var(--bg-card); color: var(--text-primary); font-family: var(--font-sans); font-size: 12px; outline: none; }
.re-link-input:focus { border-color: var(--accent-primary); }
.re-link-confirm { padding: 5px 11px; border-radius: 5px; border: none; background: var(--accent-primary); color: #fff; font-size: 12px; font-weight: 600; cursor: pointer; font-family: var(--font-sans); }
.re-link-cancel  { padding: 5px 9px; border-radius: 5px; border: 1px solid var(--border-default); background: var(--bg-card); color: var(--text-muted); font-size: 12px; cursor: pointer; font-family: var(--font-sans); }

/* ── CRITICAL: list styles inside contenteditable ── */
.re-content {
  min-height: 60px; padding: 10px 12px; font-size: 14px; line-height: 1.75;
  color: var(--text-primary); font-family: var(--font-sans); outline: none; word-break: break-word;
}
.re-content:empty::before { content: attr(data-placeholder); color: var(--text-faint); pointer-events: none; font-size: 13px; display: block; }
.re-content a { color: var(--accent-primary-h, #818cf8); text-decoration: underline; }
/* Browsers reset list styles inside contenteditable — re-declare explicitly */
.re-content ul { list-style-type: disc !important; margin: 6px 0; padding-left: 24px; }
.re-content ol { list-style-type: decimal !important; margin: 6px 0; padding-left: 24px; }
.re-content li { display: list-item !important; margin: 2px 0; line-height: 1.65; }
.re-content ul ul  { list-style-type: circle !important; }
.re-content ul ul ul { list-style-type: square !important; }
.re-content strong { font-weight: 700; }
.re-content em { font-style: italic; }
.re-content s  { text-decoration: line-through; opacity: 0.7; }
.re-content u  { text-decoration: underline; }

/* quote block */
.be-quote-wrap { display: flex; flex-direction: column; gap: 8px; }
.be-quote-editor .re-content { border-left: 3px solid var(--accent-primary); padding-left: 14px; font-style: italic; color: var(--text-secondary); }

/* heading */
.be-heading-wrap { display: flex; align-items: center; gap: 8px; }
.be-heading-level { padding: 6px 30px 6px 8px; border-radius: var(--radius-md); border: 1px solid var(--border-default); background-color: var(--bg-card); color: var(--text-muted); font-size: 12px; font-family: var(--font-sans); cursor: pointer; flex-shrink: 0; outline: none; }
.be-heading-level:focus { border-color: var(--accent-primary); }
.be-heading-input { flex: 1; min-width: 0; padding: 8px 12px; border-radius: var(--radius-md); border: 1px solid var(--border-default); background: var(--bg-card); color: var(--text-primary); font-family: var(--font-sans); outline: none; transition: border-color 150ms; }
.be-heading-input:focus { border-color: var(--accent-primary); box-shadow: 0 0 0 3px var(--accent-primary-10, rgba(99,102,241,0.1)); }
.be-h2 { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
.be-h3 { font-size: 15px; font-weight: 600; }

/* image */
.be-image-wrap { display: flex; flex-direction: column; gap: 8px; }
.be-input { width: 100%; padding: 7px 10px; background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-md); color: var(--text-primary); font-family: var(--font-sans); font-size: 13px; outline: none; transition: border-color 150ms; box-sizing: border-box; }
.be-input:focus { border-color: var(--accent-primary); }
.be-image-drop { border: 2px dashed var(--border-strong); border-radius: var(--radius-lg); padding: 20px 16px; display: flex; flex-direction: column; align-items: center; gap: 6px; cursor: pointer; text-align: center; transition: all 150ms; background: var(--bg-card); }
.be-image-drop:hover { border-color: var(--accent-primary); background: var(--accent-primary-10, rgba(99,102,241,0.04)); }
.be-drop-icon { color: var(--text-faint); }
.be-drop-text { font-size: 13px; color: var(--text-muted); margin: 0; }
.be-link { color: var(--accent-primary-h, #818cf8); text-decoration: underline; }
.be-drop-sub { font-size: 11px; color: var(--text-faint); margin: 0; }
.be-drop-divider { width: 100%; display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--text-faint); margin: 2px 0; }
.be-drop-divider::before, .be-drop-divider::after { content: ""; flex: 1; height: 1px; background: var(--border-subtle); }
.be-uploading { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-muted); }
.be-image-preview-wrap { display: flex; flex-direction: column; gap: 8px; }
.be-image-preview { width: 100%; max-height: 200px; object-fit: cover; border-radius: var(--radius-md); border: 1px solid var(--border-default); display: block; }
.be-image-actions { display: flex; gap: 8px; }
.be-action-btn { display: flex; align-items: center; gap: 4px; padding: 5px 11px; border-radius: var(--radius-md); border: 1px solid var(--border-default); background: var(--bg-card); color: var(--text-muted); font-size: 12px; font-family: var(--font-sans); cursor: pointer; transition: all 120ms; }
.be-action-btn:hover { color: var(--text-primary); border-color: var(--border-strong); }
.be-action-danger:hover { color: #ef4444 !important; border-color: rgba(239,68,68,0.35) !important; }

/* code */
.be-code-wrap { border: 1px solid rgba(255,255,255,0.06); border-radius: var(--radius-md); overflow: hidden; background: #07101d; }
.be-code-header { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: rgba(255,255,255,0.025); border-bottom: 1px solid rgba(255,255,255,0.06); flex-wrap: wrap; }
.be-code-dots { display: flex; gap: 5px; }
.be-code-dots span { width: 10px; height: 10px; border-radius: 50%; }
.be-code-dots span:nth-child(1) { background: rgba(255,95,87,0.5); }
.be-code-dots span:nth-child(2) { background: rgba(255,189,46,0.5); }
.be-code-dots span:nth-child(3) { background: rgba(39,201,63,0.5); }
.be-code-lang { -webkit-appearance: none; -moz-appearance: none; appearance: none; background-color: rgba(255,255,255,0.07); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 8px center; border: 1px solid rgba(255,255,255,0.12); border-radius: 5px; padding: 4px 26px 4px 9px; color: #94a3b8; font-size: 11px; font-family: var(--font-mono, monospace); cursor: pointer; outline: none; }
.be-code-lang:focus { border-color: rgba(99,102,241,0.5); }
.be-code-lang option { background-color: #1e293b; color: #e2e8f0; }
.be-code-hint { font-size: 11px; color: rgba(148,163,184,0.4); margin-left: auto; }
.be-code-ta { width: 100%; min-height: 120px; padding: 12px 14px; background: transparent; border: none; outline: none; color: #e2e8f0; font-family: var(--font-mono, monospace); font-size: 13px; line-height: 1.7; resize: vertical; box-sizing: border-box; }
.be-code-ta::placeholder { color: rgba(148,163,184,0.3); }

/* divider */
.be-divider-preview { display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 8px 0; }
.be-divider-line { width: 100%; border-top: 2px dashed var(--border-strong); }
.be-divider-label { font-size: 10px; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.08em; }

/* delete dialog */
.del-dialog { background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-2xl, 16px); padding: 28px 24px; display: flex; flex-direction: column; align-items: center; gap: 12px; max-width: 360px; width: calc(100vw - 28px); box-shadow: var(--shadow-lg); margin: auto; }
.del-icon  { font-size: 44px; }
.del-title { font-size: 18px; font-weight: 700; color: var(--text-primary); margin: 0; text-align: center; }
.del-body  { font-size: 14px; color: var(--text-muted); text-align: center; line-height: 1.5; margin: 0; }
.del-actions { display: flex; gap: 10px; width: 100%; margin-top: 4px; }
.del-cancel  { flex: 1; padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-default); background: var(--bg-surface); color: var(--text-secondary); font-size: 13px; font-weight: 500; font-family: var(--font-sans); cursor: pointer; transition: all 150ms; }
.del-cancel:hover { background: var(--bg-elevated); }
.del-confirm { flex: 1; padding: 10px; border-radius: var(--radius-md); border: none; background: #ef4444; color: #fff; font-size: 13px; font-weight: 600; font-family: var(--font-sans); cursor: pointer; transition: opacity 150ms; display: flex; align-items: center; justify-content: center; gap: 6px; }
.del-confirm:hover { opacity: 0.88; }
.del-confirm:disabled, .del-cancel:disabled { opacity: 0.55; cursor: not-allowed; }
`;

// ── ICONS ──────────────────────────────────────────────────────

function BoldIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
      <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
    </svg>
  );
}
function ItalicIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="19" y1="4" x2="10" y2="4" />
      <line x1="14" y1="20" x2="5" y2="20" />
      <line x1="15" y1="4" x2="9" y2="20" />
    </svg>
  );
}
function UnderlineIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M6 3v7a6 6 0 0 0 12 0V3" />
      <line x1="4" y1="21" x2="20" y2="21" />
    </svg>
  );
}
function StrikeIcon() {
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
      <line x1="5" y1="12" x2="19" y2="12" />
      <path d="M16 6C16 6 14.5 4 12 4s-5 1.5-5 4c0 2 1.5 3 4 3.5" />
      <path d="M8 17c0 0 1.5 3 4 3s5-1.5 5-4" />
    </svg>
  );
}
function BulletIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="9" y1="6" x2="20" y2="6" />
      <line x1="9" y1="12" x2="20" y2="12" />
      <line x1="9" y1="18" x2="20" y2="18" />
      <circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
function NumberedIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="10" y1="6" x2="21" y2="6" />
      <line x1="10" y1="12" x2="21" y2="12" />
      <line x1="10" y1="18" x2="21" y2="18" />
      <path d="M4 6h1v4" />
      <path d="M4 10h2" />
      <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
    </svg>
  );
}
function AlignLeftIcon() {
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
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="15" y2="12" />
      <line x1="3" y1="18" x2="18" y2="18" />
    </svg>
  );
}
function AlignCenterIcon() {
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
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="6" y1="12" x2="18" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  );
}
function AlignRightIcon() {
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
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="9" y1="12" x2="21" y2="12" />
      <line x1="6" y1="18" x2="21" y2="18" />
    </svg>
  );
}
function LinkIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
function ClearIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M4 7h16" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12" />
      <path d="M9 7V4h6v3" />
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
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}
function TrashSmIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <svg
      style={{ animation: "ab-spin 0.7s linear infinite" }}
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
function UploadIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
    </svg>
  );
}
function ImageUploadIcon() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}
function SwapIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}
function BackIcon() {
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
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg
      width="11"
      height="11"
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
function EyeIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function EyeOffIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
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
function FileTextIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}
function ParagraphIcon() {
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
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="3" y1="14" x2="18" y2="14" />
      <line x1="3" y1="18" x2="15" y2="18" />
    </svg>
  );
}
function HeadingMenuIcon() {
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
      <path d="M4 12h16M4 6h4M4 18h4" />
    </svg>
  );
}
function QuoteMenuIcon() {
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
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
    </svg>
  );
}
function ImageMenuIcon() {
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
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}
function CodeMenuIcon() {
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
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}
function DividerMenuIcon() {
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
      <line x1="3" y1="12" x2="21" y2="12" />
    </svg>
  );
}
