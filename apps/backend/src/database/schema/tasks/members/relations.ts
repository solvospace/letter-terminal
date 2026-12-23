import { userTable } from "../../users/schema.js";
import { taskTable } from "../schema.js";
import { taskMemberTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const taskMemberRelations = relations(taskMemberTable, ({ one }) => ({
    task: one(taskTable, {
        fields: [taskMemberTable.taskId],
        references: [taskTable.id],
    }),

    user: one(userTable, {
        fields: [taskMemberTable.userId],
        references: [userTable.id],
    }),
}));
