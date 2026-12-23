import { userTable } from "../../users/schema.js";
import { taskTable } from "../schema.js";
import { taskAttachmentTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const taskAttachmentRelations = relations(taskAttachmentTable, ({ one }) => ({
    task: one(taskTable, {
        fields: [taskAttachmentTable.taskId],
        references: [taskTable.id],
    }),

    uploader: one(userTable, {
        fields: [taskAttachmentTable.uploadedBy],
        references: [userTable.id],
        relationName: "task_attachment_uploader",
    }),
}));
