import { Todo, CreateTodoPayload, UpdateTodoPayload } from "./types";

const BASE =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api";

export async function fetchTodos(): Promise<Todo[]> {
    const res = await fetch(`${BASE}/todos`, { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to fetch todos");
    return res.json();
}

export async function createTodo(payload: CreateTodoPayload): Promise<Todo> {
    const res = await fetch(`${BASE}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to create todo");
    return res.json();
}

export async function updateTodo(id: number, payload: UpdateTodoPayload): Promise<Todo> {
    const res = await fetch(`${BASE}/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to update todo");
    return res.json();
}

export async function deleteTodo(id: number): Promise<void> {
    const res = await fetch(`${BASE}/todos/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete todo");
}
