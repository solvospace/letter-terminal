import { userTable } from "../../users/schema.js";
import { taskTable } from "../schema.js";
import { taskHistoryTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const taskHistoryRelations = relations(taskHistoryTable, ({ one }) => ({
    task: one(taskTable, {
        fields: [taskHistoryTable.projectId, taskHistoryTable.taskId],
        references: [taskTable.projectId, taskTable.id],
    }),

    actor: one(userTable, {
        fields: [taskHistoryTable.actorId],
        references: [userTable.id],
    }),
}));
