import { pool } from "../lib/db.js";
import type { Task } from "../types/task.js";

type TaskRow = Task;

export async function createTask(
    userId: string,
    title: string
): Promise<Task> {
    const result = await pool.query<TaskRow>(
        `
        INSERT INTO support_tasks (title, user_id)
        VALUES ($1, $2)
        RETURNING id, title, status, user_id, created_at, updated_at
        `,
        [title, userId]
    );

    const task = result.rows[0];

    if (!task) {
        throw new Error("Failed to create task");
    }

    return task;
}