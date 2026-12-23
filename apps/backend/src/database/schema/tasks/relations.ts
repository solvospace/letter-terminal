import { panelTable } from "../panels/schema.js";
import { projectTable } from "../projects/schema.js";
import { userTable } from "../users/schema.js";
import { taskAttachmentTable } from "./attachments/schema.js";
import { commentTable } from "./comments/schema.js";
import { taskHistoryTable } from "./history/schema.js";
import { taskLabelTable } from "./labels/schema.js";
import { taskMemberTable } from "./members/schema.js";
import { taskTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const taskRelations = relations(taskTable, ({ one, many }) => ({
    project: one(projectTable, {
        fields: [taskTable.projectId],
        references: [projectTable.id],
    }),

    panel: one(panelTable, {
        fields: [taskTable.projectId, taskTable.panelId],
        references: [panelTable.projectId, panelTable.id],
    }),

    creator: one(userTable, {
        fields: [taskTable.createdBy],
        references: [userTable.id],
        relationName: "task_creator",
    }),
    members: many(taskMemberTable),
    labels: many(taskLabelTable),
    comments: many(commentTable),
    attachments: many(taskAttachmentTable),
    history: many(taskHistoryTable),
}));
