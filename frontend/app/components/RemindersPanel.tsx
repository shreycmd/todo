"use client";

import { Todo, getDeadlineStatus, formatDeadline } from "../lib/types";

interface Props {
    todos: Todo[];
}

export default function RemindersPanel({ todos }: Props) {
    const reminders = todos.filter((t) => {
        const s = getDeadlineStatus(t.deadline, t.completed);
        return s === "overdue" || s === "critical" || s === "warning";
    });

    if (reminders.length === 0) return null;

    const overdueCount = reminders.filter(
        (t) => getDeadlineStatus(t.deadline, t.completed) === "overdue"
    ).length;
    const urgentCount = reminders.filter(
        (t) => getDeadlineStatus(t.deadline, t.completed) === "critical"
    ).length;

    return (
        <div
            className="rounded-2xl p-5 animate-slide-up mb-6 border"
            style={{
                background: "rgba(239,68,68,0.06)",
                borderColor: "rgba(239,68,68,0.2)",
            }}
        >
            {/* Header */}
            <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">🔔</span>
                <h2 className="font-semibold text-sm" style={{ color: "#f87171" }}>
                    Reminders — {reminders.length} task{reminders.length > 1 ? "s" : ""} need attention
                </h2>
                {overdueCount > 0 && (
                    <span className="badge badge-danger ml-auto">
                        {overdueCount} Overdue
                    </span>
                )}
            </div>

            {/* Reminder list */}
            <div className="space-y-2">
                {reminders.map((t) => {
                    const s = getDeadlineStatus(t.deadline, t.completed);
                    const isOverdue = s === "overdue";
                    const isCritical = s === "critical";
                    return (
                        <div
                            key={t.id}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5"
                            style={{
                                background: isOverdue || isCritical
                                    ? "rgba(239,68,68,0.08)"
                                    : "rgba(245,158,11,0.08)",
                                borderLeft: `3px solid ${isOverdue || isCritical ? "#ef4444" : "#f59e0b"
                                    }`,
                            }}
                        >
                            <span className="shrink-0">
                                {isOverdue ? "🚨" : isCritical ? "⚠️" : "⏰"}
                            </span>
                            <span
                                className="text-sm font-medium flex-1 truncate"
                                style={{ color: "var(--text-primary)" }}
                            >
                                {t.title}
                            </span>
                            <span
                                className="text-xs shrink-0"
                                style={{
                                    color: isOverdue || isCritical ? "#ef4444" : "#f59e0b",
                                }}
                            >
                                {formatDeadline(t.deadline)}
                            </span>
                        </div>
                    );
                })}
            </div>

            {urgentCount === 0 && overdueCount === 0 && (
                <p className="text-xs mt-3" style={{ color: "var(--text-muted)" }}>
                    These tasks are due within 24 hours.
                </p>
            )}
        </div>
    );
}
