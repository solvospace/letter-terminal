import { projectTable } from "../../projects/schema.js";
import { userTable } from "../../users/schema.js";
import { taskTable } from "../schema.js";
import { labelTable, taskLabelTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const labelRelations = relations(labelTable, ({ one, many }) => ({
    project: one(projectTable, {
        fields: [labelTable.projectId],
        references: [projectTable.id],
    }),

    creator: one(userTable, {
        fields: [labelTable.createdBy],
        references: [userTable.id],
        relationName: "label_creator",
    }),

    taskLabels: many(taskLabelTable),
}));

export const taskLabelRelations = relations(taskLabelTable, ({ one }) => ({
    task: one(taskTable, {
        fields: [taskLabelTable.projectId, taskLabelTable.taskId],
        references: [taskTable.projectId, taskTable.id],
    }),

    label: one(labelTable, {
        fields: [taskLabelTable.projectId, taskLabelTable.labelId],
        references: [labelTable.projectId, labelTable.id],
    }),
}));
