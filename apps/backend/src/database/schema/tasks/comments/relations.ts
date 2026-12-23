import { userTable } from "../../users/schema.js";
import { taskTable } from "../schema.js";
import { commentTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const commentRelations = relations(commentTable, ({ one, many }) => ({
    task: one(taskTable, {
        fields: [commentTable.taskId],
        references: [taskTable.id],
    }),

    author: one(userTable, {
        fields: [commentTable.userId],
        references: [userTable.id],
        relationName: "comment_author",
    }),

    parentComment: one(commentTable, {
        fields: [commentTable.taskId, commentTable.parentCommentId],
        references: [commentTable.taskId, commentTable.id],
        relationName: "comment_replies",
    }),

    replies: many(commentTable, {
        relationName: "comment_replies",
    }),
}));
