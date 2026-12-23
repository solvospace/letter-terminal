import { panelTable } from "../panels/schema.js";
import { projectTable } from "../projects/schema.js";
import { userTable } from "../users/schema.js";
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
}));
