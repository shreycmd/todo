"use client";

import { useState } from "react";
import { Todo, getDeadlineStatus, formatDeadline } from "../lib/types";
import { updateTodo, deleteTodo } from "../lib/api";

interface Props {
    todo: Todo;
    index: number;
    onRefresh: () => void;
}

export default function TodoItem({ todo, index, onRefresh }: Props) {
    const [editing, setEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(todo.title);
    const [editDesc, setEditDesc] = useState(todo.description);
    const [editDeadline, setEditDeadline] = useState(
        todo.deadline ? todo.deadline.slice(0, 16) : ""
    );
    const [saving, setSaving] = useState(false);

    const status = getDeadlineStatus(todo.deadline, todo.completed);
    const deadlineLabel = formatDeadline(todo.deadline);

    const ringClass =
        status === "overdue" || status === "critical"
            ? "urgent-ring"
            : status === "warning"
                ? "warning-ring"
                : "";

    const badgeConfig = {
        overdue: { cls: "badge-danger", label: "Overdue" },
        critical: { cls: "badge-danger", label: "Critical" },
        warning: { cls: "badge-warning", label: "Due Soon" },
        ok: { cls: "badge-info", label: deadlineLabel },
        none: null,
    }[status];

    const toggleComplete = async () => {
        await updateTodo(todo.id, { completed: !todo.completed });
        onRefresh();
    };

    const handleSave = async () => {
        if (!editTitle.trim()) return;
        setSaving(true);
        await updateTodo(todo.id, {
            title: editTitle.trim(),
            description: editDesc.trim(),
            deadline: editDeadline || null,
        });
        setSaving(false);
        setEditing(false);
        onRefresh();
    };

    const handleDelete = async () => {
        await deleteTodo(todo.id);
        onRefresh();
    };

    const animDelay = { animationDelay: `${index * 40}ms` };

    return (
        <div
            className={`glass-card p-4 animate-slide-up ${ringClass} ${todo.completed ? "opacity-60" : ""
                }`}
            style={animDelay}
        >
            {editing ? (
                /* ── Edit Mode ── */
                <div className="space-y-3">
                    <input
                        type="text"
                        className="input-field text-sm"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Title"
                    />
                    <textarea
                        className="input-field text-sm resize-none"
                        rows={2}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description"
                    />
                    <input
                        type="datetime-local"
                        className="input-field text-sm"
                        value={editDeadline}
                        onChange={(e) => setEditDeadline(e.target.value)}
                        style={{ colorScheme: "dark" }}
                    />
                    <div className="flex gap-2 pt-1">
                        <button className="btn-primary text-xs px-3 py-1.5" onClick={handleSave} disabled={saving}>
                            {saving ? "Saving…" : "Save"}
                        </button>
                        <button className="btn-ghost text-xs px-3 py-1.5" onClick={() => setEditing(false)}>
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                /* ── View Mode ── */
                <div className="flex items-start gap-3">
                    {/* Checkbox */}
                    <input
                        type="checkbox"
                        className="custom-checkbox mt-0.5"
                        checked={todo.completed}
                        onChange={toggleComplete}
                        id={`todo-check-${todo.id}`}
                    />

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center flex-wrap gap-2 mb-0.5">
                            <span
                                className={`text-sm font-medium leading-snug ${todo.completed ? "line-through" : ""
                                    }`}
                                style={{
                                    color: todo.completed
                                        ? "var(--text-muted)"
                                        : "var(--text-primary)",
                                }}
                            >
                                {todo.title}
                            </span>

                            {/* Badge */}
                            {!todo.completed && badgeConfig && (
                                <span className={`badge ${badgeConfig.cls}`}>
                                    {badgeConfig.label}
                                </span>
                            )}
                            {todo.completed && (
                                <span className="badge badge-success">Done</span>
                            )}
                        </div>

                        {todo.description && (
                            <p
                                className="text-xs mt-0.5 leading-relaxed line-clamp-2"
                                style={{ color: "var(--text-muted)" }}
                            >
                                {todo.description}
                            </p>
                        )}

                        {/* Footer meta */}
                        <div className="flex items-center gap-3 mt-2">
                            {todo.deadline && (
                                <span
                                    className="flex items-center gap-1 text-xs"
                                    style={{
                                        color:
                                            status === "overdue" || status === "critical"
                                                ? "var(--danger)"
                                                : status === "warning"
                                                    ? "var(--warning)"
                                                    : "var(--text-muted)",
                                    }}
                                >
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    {deadlineLabel}
                                </span>
                            )}
                            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                                {new Date(todo.createdAt).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                })}
                            </span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                        <button
                            className="btn-ghost p-1.5"
                            onClick={() => setEditing(true)}
                            title="Edit task"
                            style={{ padding: "0.35rem 0.5rem" }}
                        >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                        </button>
                        <button
                            className="btn-danger"
                            onClick={handleDelete}
                            title="Delete task"
                            style={{ padding: "0.35rem 0.5rem" }}
                        >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6M14 11v6" />
                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
