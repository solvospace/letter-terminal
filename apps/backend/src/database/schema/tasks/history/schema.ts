import { userTable } from "../../users/schema.js";
import { taskTable } from "../schema.js";
import { sql } from "drizzle-orm";
import { pgTable, uuid, varchar, jsonb, timestamp, index, foreignKey } from "drizzle-orm/pg-core";

export const taskHistoryTable = pgTable(
    "task_history",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        projectId: uuid("project_id").notNull(),

        taskId: uuid("task_id").notNull(),

        actorId: uuid("actor_id").references(() => userTable.id, {
            onDelete: "set null",
        }),

        action: varchar("action", { length: 80 }).notNull(),

        details: jsonb("details")
            .notNull()
            .default(sql`'{}'::jsonb`),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        index("task_history_task_created_at_idx").on(table.taskId, table.createdAt),

        index("task_history_project_created_at_idx").on(table.projectId, table.createdAt),

        index("task_history_actor_id_idx").on(table.actorId),

        foreignKey({
            columns: [table.projectId, table.taskId],
            foreignColumns: [taskTable.projectId, taskTable.id],
            name: "task_history_project_task_fk",
        }).onDelete("cascade"),
    ],
);
