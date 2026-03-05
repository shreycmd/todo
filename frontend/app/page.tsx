"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchTodos } from "./lib/api";
import { Todo } from "./lib/types";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import RemindersPanel from "./components/RemindersPanel";

type Filter = "all" | "active" | "completed";

export default function HomePage() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [filter, setFilter] = useState<Filter>("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);

    const loadTodos = useCallback(async () => {
        try {
            const data = await fetchTodos();
            setTodos(data);
            setError("");
        } catch {
            setError("Could not connect to backend. Make sure it's running on port 5000.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTodos();
        // Auto-refresh every 30 seconds for deadline updates
        const interval = setInterval(loadTodos, 30000);
        return () => clearInterval(interval);
    }, [loadTodos]);

    const handleCreated = () => {
        setShowForm(false);
        loadTodos();
    };

    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const active = total - completed;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    const filters: { key: Filter; label: string; count: number }[] = [
        { key: "all", label: "All", count: total },
        { key: "active", label: "Active", count: active },
        { key: "completed", label: "Done", count: completed },
    ];

    return (
        <main className="min-h-screen px-4 py-10 md:py-14">
            {/* ── Header ── */}
            <div className="max-w-2xl mx-auto">
                <div className="mb-10 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-5 text-xs font-semibold tracking-wide uppercase"
                        style={{
                            background: "rgba(99,102,241,0.12)",
                            border: "1px solid rgba(99,102,241,0.25)",
                            color: "#a5b4fc",
                        }}
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                        TodoFlow
                    </div>

                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3"
                        style={{
                            background: "linear-gradient(135deg, #f1f5f9 20%, #a5b4fc 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text",
                        }}
                    >
                        Your Tasks
                    </h1>
                    <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                        Stay organized. Hit every deadline.
                    </p>
                </div>

                {/* ── Stats cards ── */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                    {[
                        { label: "Total", value: total, color: "#a5b4fc" },
                        { label: "Active", value: active, color: "#60a5fa" },
                        { label: "Done", value: completed, color: "#34d399" },
                    ].map((s) => (
                        <div key={s.label} className="glass-card p-4 text-center">
                            <div className="text-2xl font-bold" style={{ color: s.color }}>
                                {s.value}
                            </div>
                            <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                                {s.label}
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Progress bar ── */}
                {total > 0 && (
                    <div className="mb-6">
                        <div className="flex justify-between text-xs mb-2" style={{ color: "var(--text-muted)" }}>
                            <span>Progress</span>
                            <span>{progress}%</span>
                        </div>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                )}

                {/* ── Reminders ── */}
                <RemindersPanel todos={todos} />

                {/* ── Error banner ── */}
                {error && (
                    <div
                        className="rounded-xl px-4 py-3 mb-5 text-sm animate-slide-up"
                        style={{
                            background: "rgba(239,68,68,0.1)",
                            border: "1px solid rgba(239,68,68,0.25)",
                            color: "#f87171",
                        }}
                    >
                        ⚠ {error}
                    </div>
                )}

                {/* ── Add task button ── */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex gap-1 p-1 rounded-xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--glass-border)" }}>
                        {filters.map((f) => (
                            <button
                                key={f.key}
                                id={`filter-${f.key}`}
                                onClick={() => setFilter(f.key)}
                                className="px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200"
                                style={{
                                    background: filter === f.key ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "transparent",
                                    color: filter === f.key ? "white" : "var(--text-muted)",
                                    boxShadow: filter === f.key ? "0 2px 8px rgba(99,102,241,0.3)" : "none",
                                }}
                            >
                                {f.label} · {f.count}
                            </button>
                        ))}
                    </div>

                    <button
                        id="toggle-form-btn"
                        className="btn-primary flex items-center gap-2"
                        onClick={() => setShowForm((v) => !v)}
                    >
                        <span className="text-base leading-none" style={{ marginTop: "-1px" }}>
                            {showForm ? "✕" : "+"}
                        </span>
                        {showForm ? "Cancel" : "Add Task"}
                    </button>
                </div>

                {/* ── Form ── */}
                {showForm && (
                    <div className="mb-5">
                        <TodoForm onCreated={handleCreated} />
                    </div>
                )}

                {/* ── List ── */}
                {loading ? (
                    <div className="text-center py-16 animate-pulse">
                        <div className="text-3xl mb-3 opacity-30">⬢</div>
                        <p className="text-sm" style={{ color: "var(--text-muted)" }}>Loading tasks…</p>
                    </div>
                ) : (
                    <TodoList todos={todos} filter={filter} onRefresh={loadTodos} />
                )}

                {/* ── Footer ── */}
                <div className="mt-14 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                    TodoFlow · Refreshes every 30s · {new Date().getFullYear()}
                </div>
            </div>
        </main>
    );
}
