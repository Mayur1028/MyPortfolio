// src/pages/admin/Skills.tsx
// Full CRUD: add to pool, create/rename/delete categories, assign/unassign/delete individual skills.

import { useState, useRef, useEffect, DragEvent } from "react";
import {
  useSkillCategories,
  useSkillPool,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
  useAddToPool,
  useAssignSkill,
  useUnassignSkill,
  useDeleteSkillFromPool,
  type CatWithSkills,
} from "../../hooks/useSkills";
import type { Skill } from "../../types";

// ─────────────────────────────────────────────────────────────────────────────
// Palette
// ─────────────────────────────────────────────────────────────────────────────
const PALETTE: Record<
  string,
  { from: string; to: string; bg: string; border: string; label: string }
> = {
  indigo: {
    from: "#6366f1",
    to: "#818cf8",
    bg: "rgba(99,102,241,0.08)",
    border: "rgba(99,102,241,0.22)",
    label: "#818cf8",
  },
  cyan: {
    from: "#06b6d4",
    to: "#38bdf8",
    bg: "rgba(6,182,212,0.08)",
    border: "rgba(6,182,212,0.22)",
    label: "#38bdf8",
  },
  emerald: {
    from: "#10b981",
    to: "#34d399",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.22)",
    label: "#34d399",
  },
  orange: {
    from: "#f97316",
    to: "#fb923c",
    bg: "rgba(249,115,22,0.08)",
    border: "rgba(249,115,22,0.22)",
    label: "#fb923c",
  },
  rose: {
    from: "#f43f5e",
    to: "#fb7185",
    bg: "rgba(244,63,94,0.08)",
    border: "rgba(244,63,94,0.22)",
    label: "#fb7185",
  },
  violet: {
    from: "#8b5cf6",
    to: "#a78bfa",
    bg: "rgba(139,92,246,0.08)",
    border: "rgba(139,92,246,0.22)",
    label: "#a78bfa",
  },
  amber: {
    from: "#f59e0b",
    to: "#fbbf24",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.22)",
    label: "#fbbf24",
  },
  teal: {
    from: "#14b8a6",
    to: "#2dd4bf",
    bg: "rgba(20,184,166,0.08)",
    border: "rgba(20,184,166,0.22)",
    label: "#2dd4bf",
  },
};

function levelLabel(v: number) {
  if (v >= 90) return "Expert";
  if (v >= 70) return "Advanced";
  if (v >= 45) return "Intermediate";
  if (v >= 20) return "Beginner";
  return "Learning";
}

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
// Level modal
// ─────────────────────────────────────────────────────────────────────────────
function LevelModal({
  skillName,
  onConfirm,
  onCancel,
}: {
  skillName: string;
  onConfirm: (l: number) => void;
  onCancel: () => void;
}) {
  const [level, setLevel] = useState(80);
  return (
    <div className="adm-modal-backdrop" onClick={onCancel}>
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="adm-modal-title">Set Proficiency Level</h3>
        <p className="adm-modal-sub">
          How well do you know{" "}
          <strong style={{ color: "var(--text-primary)" }}>{skillName}</strong>?
        </p>
        <div style={{ marginBottom: 8 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <span
              style={{
                fontSize: 30,
                fontWeight: 800,
                color: "var(--accent-primary-h)",
                letterSpacing: "-0.03em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {level}%
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "var(--accent-cyan)",
                alignSelf: "flex-end",
                paddingBottom: 4,
              }}
            >
              {levelLabel(level)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            style={{ width: "100%", accentColor: "var(--accent-primary)" }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 4,
            }}
          >
            {["None", "Beginner", "Intermediate", "Advanced", "Expert"].map(
              (l) => (
                <span
                  key={l}
                  style={{ fontSize: 10, color: "var(--text-faint)" }}
                >
                  {l}
                </span>
              ),
            )}
          </div>
        </div>
        <div
          style={{
            height: 6,
            borderRadius: 99,
            background: "var(--bg-elevated)",
            overflow: "hidden",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${level}%`,
              borderRadius: 99,
              background:
                "linear-gradient(90deg, var(--accent-primary), var(--accent-cyan))",
              transition: "width 120ms ease",
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="btn btn-secondary"
            style={{ flex: 1, fontSize: 13 }}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            style={{ flex: 1, fontSize: 13 }}
            onClick={() => onConfirm(level)}
          >
            Assign Skill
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
  danger = true,
}: {
  message: string;
  onYes: () => void;
  onNo: () => void;
  danger?: boolean;
}) {
  return (
    <div className="adm-modal-backdrop" onClick={onNo}>
      <div
        className="adm-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 340 }}
      >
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
            style={{
              flex: 1,
              fontSize: 13,
              padding: "10px",
              borderRadius: "var(--radius-md)",
              background: danger
                ? "rgba(239,68,68,0.1)"
                : "var(--accent-primary-10)",
              border: `1px solid ${danger ? "rgba(239,68,68,0.25)" : "var(--accent-primary-20)"}`,
              color: danger ? "#ef4444" : "var(--accent-primary-h)",
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
              fontWeight: 500,
            }}
          >
            {danger ? "Delete" : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Skill chip (pool)
// ─────────────────────────────────────────────────────────────────────────────
function PoolChip({
  skill,
  onDelete,
  onDragStart,
}: {
  skill: Skill;
  onDelete: () => void;
  onDragStart: (e: DragEvent<HTMLDivElement>) => void;
}) {
  const [hov, setHov] = useState(false);
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "8px 12px",
        borderRadius: "var(--radius-md)",
        background: hov ? "var(--bg-elevated)" : "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        cursor: "grab",
        userSelect: "none",
        gap: 8,
        transition: "background 150ms, transform 150ms, box-shadow 150ms",
        transform: hov ? "translateY(-1px)" : "none",
        boxShadow: hov ? "var(--shadow-sm)" : "none",
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: "var(--text-primary)",
          flex: 1,
        }}
      >
        {skill.name}
      </span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        title="Delete skill permanently"
        style={{
          width: 20,
          height: 20,
          borderRadius: 4,
          border: "none",
          background: hov ? "rgba(239,68,68,0.12)" : "transparent",
          color: hov ? "#ef4444" : "var(--text-faint)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          flexShrink: 0,
          transition: "all 150ms",
        }}
      >
        <TrashIcon size={11} />
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Skill chip (inside category)
// ─────────────────────────────────────────────────────────────────────────────
function CatChip({
  skill,
  color,
  onRemove,
  onDragStart,
}: {
  skill: Skill;
  color: {
    from: string;
    to: string;
    bg: string;
    border: string;
    label: string;
  };
  onRemove: () => void;
  onDragStart: (e: DragEvent<HTMLDivElement>) => void;
}) {
  const [hov, setHov] = useState(false);
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: "10px 12px",
        borderRadius: "var(--radius-md)",
        background: color.bg,
        border: `1px solid ${color.border}`,
        cursor: "grab",
        userSelect: "none",
        transition: "opacity 150ms, transform 150ms, box-shadow 150ms",
        opacity: hov ? 0.85 : 1,
        transform: hov ? "translateY(-1px)" : "none",
        boxShadow: hov ? "var(--shadow-sm)" : "none",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: "var(--text-primary)",
            flex: 1,
          }}
        >
          {skill.name}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: color.label,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {skill.level}%
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            title="Return to pool"
            style={{
              width: 18,
              height: 18,
              borderRadius: 4,
              border: "none",
              background: hov ? "rgba(239,68,68,0.12)" : "var(--bg-elevated)",
              color: hov ? "#ef4444" : "var(--text-faint)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
              transition: "all 150ms",
            }}
          >
            <XIcon size={10} />
          </button>
        </div>
      </div>
      <div
        style={{
          height: 3,
          borderRadius: 99,
          background: "var(--bg-elevated)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${skill.level}%`,
            borderRadius: 99,
            background: `linear-gradient(90deg, ${color.from}, ${color.to})`,
            transition: "width 500ms cubic-bezier(0.4,0,0.2,1)",
          }}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AddRow
// ─────────────────────────────────────────────────────────────────────────────
function AddRow({
  placeholder,
  onAdd,
  buttonLabel = "Add",
  loading = false,
}: {
  placeholder: string;
  onAdd: (v: string) => void;
  buttonLabel?: string;
  loading?: boolean;
}) {
  const [val, setVal] = useState("");
  const submit = () => {
    if (val.trim()) {
      onAdd(val.trim());
      setVal("");
    }
  };
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <input
        className="input"
        placeholder={placeholder}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        style={{ flex: 1, fontSize: 13 }}
        disabled={loading}
      />
      <button
        className="btn btn-primary"
        onClick={submit}
        disabled={loading || !val.trim()}
        style={{
          fontSize: 13,
          padding: "10px 16px",
          flexShrink: 0,
          opacity: loading ? 0.7 : 1,
        }}
      >
        {buttonLabel}
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Category column
// ─────────────────────────────────────────────────────────────────────────────
function CategoryColumn({
  category,
  onDropSkill,
  onRemoveSkill,
  onDeleteCat,
  onRename,
  dragOverId,
  setDragOverId,
  onDragStartSkill,
}: {
  category: CatWithSkills;
  onDropSkill: (catId: number) => void;
  onRemoveSkill: (skill: Skill) => void;
  onDeleteCat: (catId: number, title: string) => void;
  onRename: (catId: number, title: string) => void;
  dragOverId: number | null;
  setDragOverId: (id: number | null) => void;
  onDragStartSkill: (skill: Skill, fromCatId: number) => void;
}) {
  const pal = PALETTE[category.colorKey] ?? PALETTE.indigo;
  const isOver = dragOverId === category.id;
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(category.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commitRename = () => {
    const t = editVal.trim();
    if (t && t !== category.title) onRename(category.id, t);
    else setEditVal(category.title);
    setEditing(false);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOverId(category.id);
      }}
      onDragLeave={() => setDragOverId(null)}
      onDrop={() => {
        setDragOverId(null);
        onDropSkill(category.id);
      }}
      style={{
        background: isOver ? pal.bg : "var(--bg-card)",
        border: `1px solid ${isOver ? pal.border : "var(--border-default)"}`,
        borderRadius: "var(--radius-xl)",
        overflow: "hidden",
        transition: "background 150ms, border-color 150ms, box-shadow 150ms",
        boxShadow: isOver ? `0 0 0 2px ${pal.from}30` : "none",
        minWidth: 0,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "12px 14px",
          borderBottom: `1px solid ${pal.border}`,
          background: pal.bg,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${pal.from}, ${pal.to})`,
            flexShrink: 0,
            boxShadow: `0 0 6px ${pal.from}60`,
          }}
        />

        {editing ? (
          <input
            ref={inputRef}
            value={editVal}
            onChange={(e) => setEditVal(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") {
                setEditVal(category.title);
                setEditing(false);
              }
            }}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              fontSize: 13,
              fontWeight: 600,
              color: pal.label,
              fontFamily: "var(--font-sans)",
            }}
          />
        ) : (
          <span
            onClick={() => setEditing(true)}
            title="Click to rename"
            style={{
              flex: 1,
              fontSize: 13,
              fontWeight: 600,
              color: pal.label,
              cursor: "text",
              letterSpacing: "-0.01em",
            }}
          >
            {category.title}
          </span>
        )}

        <span
          style={{
            fontSize: 11,
            color: "var(--text-faint)",
            background: "var(--bg-elevated)",
            borderRadius: 99,
            padding: "2px 7px",
            fontVariantNumeric: "tabular-nums",
            flexShrink: 0,
          }}
        >
          {category.skills.length}
        </span>
        <button
          onClick={() => onDeleteCat(category.id, category.title)}
          title="Delete category"
          style={{
            width: 22,
            height: 22,
            borderRadius: "var(--radius-sm)",
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.15)",
            color: "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <TrashIcon size={11} />
        </button>
      </div>

      {/* Skills */}
      <div
        style={{
          padding: 10,
          minHeight: 80,
          display: "flex",
          flexDirection: "column",
          gap: 7,
        }}
      >
        {category.skills.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              fontSize: 12,
              color: "var(--text-faint)",
              padding: "20px 0",
              border: `1px dashed ${pal.border}`,
              borderRadius: "var(--radius-md)",
            }}
          >
            Drop skills here
          </div>
        ) : (
          category.skills.map((skill) => (
            <CatChip
              key={skill.id}
              skill={skill}
              color={pal}
              onRemove={() => onRemoveSkill(skill)}
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move";
                onDragStartSkill(skill, category.id);
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton
// ─────────────────────────────────────────────────────────────────────────────
function SkeletonLayout() {
  return (
    <div className="sk-layout">
      <div
        className="sk-shimmer"
        style={{ height: 340, borderRadius: "var(--radius-xl)" }}
      />
      <div className="sk-cat-grid">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="sk-shimmer"
            style={{
              height: 220,
              borderRadius: "var(--radius-xl)",
              animationDelay: `${i * 80}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminSkills() {
  const { t: toast, show } = useToast();

  const { data: categories = [], isLoading: catsLoading } =
    useSkillCategories();
  const { data: pool = [], isLoading: poolLoading } = useSkillPool();
  const loading = catsLoading || poolLoading;

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const addToPool = useAddToPool();
  const assignSkill = useAssignSkill();
  const unassignSkill = useUnassignSkill();
  const deleteFromPool = useDeleteSkillFromPool();

  const dragging = useRef<{ skill: Skill; fromCatId: number | null } | null>(
    null,
  );
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const [dragOverPool, setDragOverPool] = useState(false);

  const [levelModal, setLevelModal] = useState<{
    skill: Skill;
    targetCatId: number;
  } | null>(null);
  const [confirmDel, setConfirmDel] = useState<{
    type: "category" | "skill" | "poolSkill";
    id: number;
    label: string;
    skill?: Skill;
  } | null>(null);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleAddToPool = async (name: string) => {
    try {
      await addToPool.mutateAsync(name);
      show(`"${name}" added to pool`);
    } catch {
      show("Failed to add skill", false);
    }
  };

  const handleAddCategory = async (title: string) => {
    try {
      await createCategory.mutateAsync(title);
      show(`Category "${title}" created`);
    } catch {
      show("Failed to create category", false);
    }
  };

  const handleDropOnCategory = (catId: number) => {
    if (!dragging.current) return;
    const { skill, fromCatId } = dragging.current;
    dragging.current = null;
    if (fromCatId === catId) return;
    setLevelModal({ skill, targetCatId: catId });
  };

  const handleLevelConfirm = async (level: number) => {
    if (!levelModal) return;
    const { skill, targetCatId } = levelModal;
    setLevelModal(null);
    try {
      await assignSkill.mutateAsync({
        skillId: skill.id,
        categoryId: targetCatId,
        level,
      });
      show(`"${skill.name}" assigned at ${level}%`);
    } catch {
      show("Failed to assign skill", false);
    }
  };

  const handleDropOnPool = async () => {
    if (!dragging.current) return;
    const { skill, fromCatId } = dragging.current;
    dragging.current = null;
    if (fromCatId === null) return;
    try {
      await unassignSkill.mutateAsync(skill);
      show(`"${skill.name}" returned to pool`);
    } catch {
      show("Failed to unassign", false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDel) return;
    const { type, id, label, skill } = confirmDel;
    setConfirmDel(null);
    try {
      if (type === "category") {
        await deleteCategory.mutateAsync(id);
        show(`Category "${label}" deleted`);
      }
      if (type === "skill" && skill) {
        await unassignSkill.mutateAsync(skill);
        show(`"${label}" returned to pool`);
      }
      if (type === "poolSkill") {
        await deleteFromPool.mutateAsync(id);
        show(`"${label}" deleted`);
      }
    } catch {
      show("Action failed", false);
    }
  };

  const handleRename = async (catId: number, title: string) => {
    try {
      await updateCategory.mutateAsync({ id: catId, data: { title } });
    } catch {
      show("Failed to rename", false);
    }
  };

  const totalAssigned = categories.reduce((sum, c) => sum + c.skills.length, 0);

  return (
    <>
      <style>{ADMIN_SKILLS_CSS}</style>

      {/* Toast */}
      {toast && (
        <div
          className={`adm-toast ${toast.ok ? "adm-toast--ok" : "adm-toast--err"}`}
        >
          {toast.ok ? <CheckIcon /> : <AlertIcon />}
          {toast.msg}
        </div>
      )}

      {levelModal && (
        <LevelModal
          skillName={levelModal.skill.name}
          onConfirm={handleLevelConfirm}
          onCancel={() => {
            dragging.current = null;
            setLevelModal(null);
          }}
        />
      )}

      {confirmDel && (
        <Confirm
          message={
            confirmDel.type === "category"
              ? `Delete category "${confirmDel.label}" and all its skill assignments?`
              : confirmDel.type === "poolSkill"
                ? `Permanently delete "${confirmDel.label}" from the pool?`
                : `Remove "${confirmDel.label}" from this category and return it to the pool?`
          }
          onYes={handleConfirmDelete}
          onNo={() => setConfirmDel(null)}
        />
      )}

      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Page header */}
        <div
          style={{
            marginBottom: 28,
            display: "flex",
            alignItems: "flex-start",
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
              Skills
            </h1>
            <p
              style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}
            >
              Add skills to the pool, create categories, then drag &amp; drop to
              assign proficiency levels.
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {[
              `${totalAssigned} assigned`,
              `${pool.length} in pool`,
              `${categories.length} categories`,
            ].map((label) => (
              <span
                key={label}
                style={{
                  fontSize: 12,
                  color: "var(--text-faint)",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-md)",
                  padding: "5px 10px",
                }}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {loading ? (
          <SkeletonLayout />
        ) : (
          <div className="sk-layout">
            {/* ── Pool ── */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverPool(true);
              }}
              onDragLeave={() => setDragOverPool(false)}
              onDrop={() => {
                setDragOverPool(false);
                handleDropOnPool();
              }}
              className="pool-panel"
              style={{
                background: dragOverPool
                  ? "rgba(99,102,241,0.06)"
                  : "var(--bg-card)",
                border: `1px solid ${dragOverPool ? "var(--accent-primary)" : "var(--border-default)"}`,
                boxShadow: dragOverPool
                  ? "0 0 0 2px rgba(99,102,241,0.15)"
                  : "none",
              }}
            >
              {/* Pool header */}
              <div
                style={{
                  padding: "14px 14px 12px",
                  borderBottom: "1px solid var(--border-subtle)",
                  background: "var(--bg-surface)",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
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
                  <PoolIcon />
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--text-primary)",
                    }}
                  >
                    Skill Pool
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-faint)" }}>
                    Drag into categories
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "var(--accent-primary-h)",
                    background: "var(--accent-primary-10)",
                    border: "1px solid var(--accent-primary-20)",
                    borderRadius: 99,
                    padding: "2px 8px",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {pool.length}
                </span>
              </div>

              {/* Add input */}
              <div
                style={{
                  padding: "12px 12px 10px",
                  borderBottom: "1px solid var(--border-subtle)",
                }}
              >
                <AddRow
                  placeholder="Add skill (e.g. React)"
                  onAdd={handleAddToPool}
                  buttonLabel="+"
                  loading={addToPool.isPending}
                />
              </div>

              {/* Pool list */}
              <div
                style={{
                  padding: 10,
                  display: "flex",
                  flexDirection: "column",
                  gap: 7,
                  minHeight: 60,
                  maxHeight: "58vh",
                  overflowY: "auto",
                }}
              >
                {pool.length === 0 ? (
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--text-faint)",
                      textAlign: "center",
                      padding: "20px 0",
                    }}
                  >
                    Pool is empty — add skills above
                  </div>
                ) : (
                  pool.map((skill) => (
                    <PoolChip
                      key={skill.id}
                      skill={skill}
                      onDelete={() =>
                        setConfirmDel({
                          type: "poolSkill",
                          id: skill.id,
                          label: skill.name,
                        })
                      }
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        dragging.current = { skill, fromCatId: null };
                      }}
                    />
                  ))
                )}
              </div>
            </div>

            {/* ── Categories side ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Add category */}
              <div
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-xl)",
                  padding: "14px 16px",
                }}
              >
                <p
                  style={{
                    fontSize: 12,
                    color: "var(--text-muted)",
                    marginBottom: 10,
                  }}
                >
                  Create a new category (e.g. Frontend, Backend, DevOps…)
                </p>
                <AddRow
                  placeholder="Category name"
                  onAdd={handleAddCategory}
                  buttonLabel="Create"
                  loading={createCategory.isPending}
                />
              </div>

              {categories.length === 0 ? (
                <div
                  style={{
                    background: "var(--bg-card)",
                    border: "1px dashed var(--border-strong)",
                    borderRadius: "var(--radius-xl)",
                    padding: "40px 24px",
                    textAlign: "center",
                    color: "var(--text-faint)",
                    fontSize: 13,
                  }}
                >
                  No categories yet — create one above to start organising your
                  skills
                </div>
              ) : (
                <div className="sk-cat-grid">
                  {categories.map((cat) => (
                    <CategoryColumn
                      key={cat.id}
                      category={cat}
                      onDropSkill={handleDropOnCategory}
                      onRemoveSkill={(skill) =>
                        setConfirmDel({
                          type: "skill",
                          id: skill.id,
                          label: skill.name,
                          skill,
                        })
                      }
                      onDeleteCat={(id, title) =>
                        setConfirmDel({ type: "category", id, label: title })
                      }
                      onRename={handleRename}
                      dragOverId={dragOverId}
                      setDragOverId={setDragOverId}
                      onDragStartSkill={(skill, fromCatId) => {
                        dragging.current = { skill, fromCatId };
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* How-to hints */}
        <div
          style={{
            marginTop: 28,
            padding: "14px 18px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-xl)",
            display: "flex",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          {[
            ["①", "Type a skill name and click + to add it to the pool"],
            ["②", "Create categories like Frontend, Backend, DevOps"],
            ["③", "Drag skills from pool into a category to assign"],
            ["④", "Set proficiency (0–100%) in the modal that appears"],
            ["⑤", "Click × on a chip to unassign; 🗑 to delete permanently"],
          ].map(([icon, text]) => (
            <div
              key={icon as string}
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <span
                style={{
                  fontSize: 15,
                  color: "var(--accent-primary-h)",
                  flexShrink: 0,
                }}
              >
                {icon}
              </span>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                {text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const ADMIN_SKILLS_CSS = `
/* Modal */
.adm-modal-backdrop {
  position: fixed; inset: 0; z-index: 200;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,0.6); backdrop-filter: blur(6px);
}
.adm-modal {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  padding: 32px 28px;
  width: min(380px, calc(100vw - 32px));
  box-shadow: var(--shadow-lg);
  animation: fade-up 0.25s ease both;
}
.adm-modal-title { font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
.adm-modal-sub   { font-size: 13px; color: var(--text-muted); margin-bottom: 24px; }

/* Toast */
.adm-toast {
  position: fixed; top: 80px; right: 24px; z-index: 300;
  padding: 12px 18px; border-radius: var(--radius-lg);
  font-size: 13px; font-weight: 500; box-shadow: var(--shadow-lg);
  animation: fade-up 0.3s ease both;
  display: flex; align-items: center; gap: 8px;
}
.adm-toast--ok  { background: rgba(34,197,94,0.12);  border: 1px solid rgba(34,197,94,0.28);  color: #22c55e; }
.adm-toast--err { background: rgba(239,68,68,0.12);  border: 1px solid rgba(239,68,68,0.28);  color: #ef4444; }

/* Layout */
.sk-layout {
  display: grid;
  grid-template-columns: 270px 1fr;
  gap: 18px;
  align-items: start;
}
@media (max-width: 860px) {
  .sk-layout { grid-template-columns: 1fr; }
}

/* Pool panel */
.pool-panel {
  border-radius: var(--radius-xl);
  overflow: hidden;
  display: flex; flex-direction: column;
  position: sticky; top: 24;
  transition: background 150ms, border-color 150ms, box-shadow 150ms;
}
@media (max-width: 860px) {
  .pool-panel { position: static; }
}

/* Cat grid */
.sk-cat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 14px;
}
@media (max-width: 640px) {
  .sk-cat-grid { grid-template-columns: 1fr; }
}

/* Shimmer */
.sk-shimmer {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: sk-shimmer 1.4s ease-in-out infinite;
}
@keyframes sk-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`;

/* ── Tiny icons ── */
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
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
function XIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="2" y1="2" x2="10" y2="10" />
      <line x1="10" y1="2" x2="2" y2="10" />
    </svg>
  );
}
function PoolIcon() {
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
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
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
