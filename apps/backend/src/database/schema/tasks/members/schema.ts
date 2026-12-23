import { projectTable } from "../../projects/schema.js";
import { userTable } from "../../users/schema.js";
import { workspaceMemberTable } from "../../workspaces/schema.js";
import { taskTable } from "../schema.js";
import { sql } from "drizzle-orm";
import { pgTable, uuid, timestamp, uniqueIndex, index, foreignKey } from "drizzle-orm/pg-core";

export const taskMemberTable = pgTable(
    "task_members",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        workspaceId: uuid("workspace_id").notNull(),

        projectId: uuid("project_id").notNull(),

        taskId: uuid("task_id").notNull(),

        userId: uuid("user_id")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "cascade",
            }),

        assignedAt: timestamp("assigned_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        uniqueIndex("task_members_task_user_unique").on(table.taskId, table.userId),

        index("task_members_user_id_idx").on(table.userId),

        foreignKey({
            columns: [table.projectId, table.taskId],
            foreignColumns: [taskTable.projectId, taskTable.id],
            name: "task_members_project_task_fk",
        }).onDelete("cascade"),

        foreignKey({
            columns: [table.workspaceId, table.projectId],
            foreignColumns: [projectTable.workspaceId, projectTable.id],
            name: "task_members_workspace_project_fk",
        }).onDelete("cascade"),

        foreignKey({
            columns: [table.workspaceId, table.userId],
            foreignColumns: [workspaceMemberTable.workspaceId, workspaceMemberTable.userId],
            name: "task_members_workspace_member_fk",
        }).onDelete("cascade"),
    ],
);
