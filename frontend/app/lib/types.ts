// Types shared across the app
export interface Todo {
    id: number;
    title: string;
    description: string;
    completed: boolean;
    deadline: string | null; // ISO date string
    createdAt: string;
}

export type CreateTodoPayload = {
    title: string;
    description?: string;
    deadline?: string;
};

export type UpdateTodoPayload = Partial<{
    title: string;
    description: string;
    completed: boolean;
    deadline: string | null;
}>;

// Deadline helpers
export function getDeadlineStatus(deadline: string | null, completed: boolean) {
    if (!deadline || completed) return "none";
    const now = new Date().getTime();
    const due = new Date(deadline).getTime();
    const diff = due - now;
    if (diff < 0) return "overdue";
    if (diff < 6 * 60 * 60 * 1000) return "critical"; // < 6 hours
    if (diff < 24 * 60 * 60 * 1000) return "warning";  // < 24 hours
    return "ok";
}

export function formatDeadline(deadline: string | null): string {
    if (!deadline) return "";
    const date = new Date(deadline);
    const now = new Date();
    const diff = date.getTime() - now.getTime();

    if (diff < 0) {
        const ago = Math.abs(diff);
        if (ago < 60 * 60 * 1000) return `${Math.floor(ago / 60000)}m overdue`;
        if (ago < 24 * 60 * 60 * 1000) return `${Math.floor(ago / 3600000)}h overdue`;
        return `${Math.floor(ago / 86400000)}d overdue`;
    }

    if (diff < 60 * 60 * 1000) return `in ${Math.floor(diff / 60000)}m`;
    if (diff < 24 * 60 * 60 * 1000) return `in ${Math.floor(diff / 3600000)}h`;

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
}
