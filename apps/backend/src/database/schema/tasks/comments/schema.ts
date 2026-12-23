import { userTable } from "../../users/schema.js";
import { taskTable } from "../schema.js";
import { sql } from "drizzle-orm";
import { pgTable, uuid, text, timestamp, index, foreignKey, uniqueIndex } from "drizzle-orm/pg-core";

export const commentTable = pgTable(
    "comments",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        taskId: uuid("task_id")
            .notNull()
            .references(() => taskTable.id, {
                onDelete: "cascade",
            }),

        userId: uuid("user_id")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "restrict",
            }),

        parentCommentId: uuid("parent_comment_id"),

        content: text("content").notNull(),

        editedAt: timestamp("edited_at", {
            precision: 6,
            withTimezone: true,
        }),

        deletedAt: timestamp("deleted_at", {
            precision: 6,
            withTimezone: true,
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
        uniqueIndex("comments_task_id_id_unique").on(table.taskId, table.id),

        index("comments_task_created_at_idx").on(table.taskId, table.createdAt),

        index("comments_user_id_idx").on(table.userId),

        foreignKey({
            columns: [table.taskId, table.parentCommentId],
            foreignColumns: [table.taskId, table.id],
            name: "comments_parent_comment_fk",
        }).onDelete("cascade"),
    ],
);
