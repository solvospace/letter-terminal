import { userTable } from "../../users/schema.js";
import { taskTable } from "../schema.js";
import { sql } from "drizzle-orm";
import { pgTable, uuid, varchar, text, bigint, timestamp, index } from "drizzle-orm/pg-core";

export const taskAttachmentTable = pgTable(
    "task_attachments",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        taskId: uuid("task_id")
            .notNull()
            .references(() => taskTable.id, {
                onDelete: "cascade",
            }),

        uploadedBy: uuid("uploaded_by")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "restrict",
            }),

        fileName: varchar("file_name", { length: 255 }).notNull(),

        fileKey: text("file_key").notNull().unique(),

        fileUrl: text("file_url"),

        mimeType: varchar("mime_type", { length: 255 }).notNull(),

        fileSize: bigint("file_size", {
            mode: "number",
        }).notNull(),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        index("task_attachments_task_id_idx").on(table.taskId),
        index("task_attachments_uploaded_by_idx").on(table.uploadedBy),
    ],
);
