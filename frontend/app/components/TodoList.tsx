"use client";

import { Todo, getDeadlineStatus } from "../lib/types";
import TodoItem from "./TodoItem";

interface Props {
    todos: Todo[];
    filter: "all" | "active" | "completed";
    onRefresh: () => void;
}

export default function TodoList({ todos, filter, onRefresh }: Props) {
    const filtered = todos.filter((t) => {
        if (filter === "active") return !t.completed;
        if (filter === "completed") return t.completed;
        return true;
    });

    if (filtered.length === 0) {
        return (
            <div className="text-center py-16 animate-slide-up">
                <div className="text-5xl mb-4 opacity-30">
                    {filter === "completed" ? "🎉" : "✦"}
                </div>
                <p style={{ color: "var(--text-muted)" }} className="text-sm">
                    {filter === "completed"
                        ? "No completed tasks yet"
                        : filter === "active"
                            ? "No active tasks — you're all caught up!"
                            : "No tasks yet. Add one above!"}
                </p>
            </div>
        );
    }

    // Sort: overdue/critical first, then by deadline, then by createdAt
    const sorted = [...filtered].sort((a, b) => {
        const priority = (t: Todo) => {
            const s = getDeadlineStatus(t.deadline, t.completed);
            if (s === "overdue") return 0;
            if (s === "critical") return 1;
            if (s === "warning") return 2;
            return 3;
        };
        const pa = priority(a), pb = priority(b);
        if (pa !== pb) return pa - pb;
        if (a.deadline && b.deadline) return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        if (a.deadline) return -1;
        if (b.deadline) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return (
        <div className="space-y-3">
            {sorted.map((todo, i) => (
                <TodoItem key={todo.id} todo={todo} index={i} onRefresh={onRefresh} />
            ))}
        </div>
    );
}
