import { projectTable } from "../../projects/schema.js";
import { userTable } from "../../users/schema.js";
import { taskTable } from "../schema.js";
import { sql } from "drizzle-orm";
import { pgTable, uuid, varchar, timestamp, uniqueIndex, index, foreignKey } from "drizzle-orm/pg-core";

export const labelTable = pgTable(
    "labels",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        projectId: uuid("project_id")
            .notNull()
            .references(() => projectTable.id, {
                onDelete: "cascade",
            }),

        name: varchar("name", { length: 50 }).notNull(),

        color: varchar("color", { length: 7 }).notNull().default("#808080"),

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
        uniqueIndex("labels_project_id_id_unique").on(table.projectId, table.id),
        uniqueIndex("labels_project_name_unique").on(table.projectId, sql`lower(${table.name})`),
    ],
);

export const taskLabelTable = pgTable(
    "task_labels",
    {
        projectId: uuid("project_id").notNull(),

        taskId: uuid("task_id").notNull(),

        labelId: uuid("label_id").notNull(),
    },
    (table) => [
        uniqueIndex("task_labels_task_label_unique").on(table.taskId, table.labelId),

        index("task_labels_label_id_idx").on(table.labelId),

        foreignKey({
            columns: [table.projectId, table.taskId],
            foreignColumns: [taskTable.projectId, taskTable.id],
            name: "task_labels_project_task_fk",
        }).onDelete("cascade"),

        foreignKey({
            columns: [table.projectId, table.labelId],
            foreignColumns: [labelTable.projectId, labelTable.id],
            name: "task_labels_project_label_fk",
        }).onDelete("cascade"),
    ],
);
