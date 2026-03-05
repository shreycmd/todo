"use client";

import { useState } from "react";
import { createTodo } from "../lib/api";
import { CreateTodoPayload } from "../lib/types";

interface Props {
    onCreated: () => void;
}

export default function TodoForm({ onCreated }: Props) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [deadline, setDeadline] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) { setError("Title is required"); return; }

        setLoading(true);
        setError("");
        try {
            const payload: CreateTodoPayload = {
                title: title.trim(),
                description: description.trim() || undefined,
                deadline: deadline || undefined,
            };
            await createTodo(payload);
            setTitle("");
            setDescription("");
            setDeadline("");
            onCreated();
        } catch {
            setError("Failed to create task. Is the backend running?");
        } finally {
            setLoading(false);
        }
    };

    // Get the minimum date-time string for today
    const minDateTime = new Date().toISOString().slice(0, 16);

    return (
        <form onSubmit={handleSubmit} className="glass-card p-6 animate-slide-up">
            <h2 className="text-lg font-semibold mb-5" style={{ color: "var(--text-primary)" }}>
                ✦ New Task
            </h2>

            <div className="space-y-4">
                {/* Title */}
                <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                        Task Title *
                    </label>
                    <input
                        id="task-title"
                        type="text"
                        className="input-field"
                        placeholder="What needs to be done?"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={100}
                    />
                </div>

                {/* Description */}
                <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                        Description
                    </label>
                    <textarea
                        id="task-description"
                        className="input-field resize-none"
                        rows={2}
                        placeholder="Add some details..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        maxLength={500}
                    />
                </div>

                {/* Deadline */}
                <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                        Deadline (optional)
                    </label>
                    <input
                        id="task-deadline"
                        type="datetime-local"
                        className="input-field"
                        value={deadline}
                        min={minDateTime}
                        onChange={(e) => setDeadline(e.target.value)}
                        style={{ colorScheme: "dark" }}
                    />
                </div>
            </div>

            {error && (
                <p className="text-sm mt-3" style={{ color: "var(--danger)" }}>
                    {error}
                </p>
            )}

            <div className="mt-5 flex justify-end">
                <button
                    id="create-task-btn"
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                    style={{ opacity: loading ? 0.7 : 1, cursor: loading ? "wait" : "pointer" }}
                >
                    {loading ? "Creating…" : "Create Task"}
                </button>
            </div>
        </form>
    );
}
