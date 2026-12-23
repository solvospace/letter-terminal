import { panelTable } from "../panels/schema.js";
import { projectTable } from "../projects/schema.js";
import { userTable } from "../users/schema.js";
import { sql } from "drizzle-orm";
import {
    pgTable,
    pgEnum,
    uuid,
    varchar,
    text,
    integer,
    timestamp,
    uniqueIndex,
    index,
    foreignKey,
} from "drizzle-orm/pg-core";

export const taskPriorityEnum = pgEnum("task_priority", ["low", "medium", "high", "urgent"]);

export const taskTable = pgTable(
    "tasks",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        projectId: uuid("project_id")
            .notNull()
            .references(() => projectTable.id, {
                onDelete: "cascade",
            }),

        panelId: uuid("panel_id").notNull(),

        title: varchar("title", { length: 255 }).notNull(),

        description: text("description"),

        priority: taskPriorityEnum("priority").notNull().default("medium"),

        position: integer("position").notNull().default(0),

        dueAt: timestamp("due_at", {
            precision: 6,
            withTimezone: true,
        }),

        archivedAt: timestamp("archived_at", {
            precision: 6,
            withTimezone: true,
        }),

        createdBy: uuid("created_by")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "restrict",
            }),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),

        updatedAt: timestamp("updated_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        uniqueIndex("tasks_project_id_id_unique").on(table.projectId, table.id),

        index("tasks_project_panel_position_idx").on(table.projectId, table.panelId, table.position),

        index("tasks_created_by_idx").on(table.createdBy),

        foreignKey({
            columns: [table.projectId, table.panelId],
            foreignColumns: [panelTable.projectId, panelTable.id],
            name: "tasks_project_panel_fk",
        }).onDelete("cascade"),
    ],
);
