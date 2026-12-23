import { projectInvitationTable, projectMemberTable, projectTable } from "../projects/schema.js";
import { taskAttachmentTable } from "../tasks/attachments/schema.js";
import { commentTable } from "../tasks/comments/schema.js";
import { taskHistoryTable } from "../tasks/history/schema.js";
import { labelTable } from "../tasks/labels/schema.js";
import { taskMemberTable } from "../tasks/members/schema.js";
import { taskTable } from "../tasks/schema.js";
import { viewTable } from "../views/schema.js";
import { workspaceInvitationTable, workspaceMemberTable, workspaceTable } from "../workspaces/schema.js";
import {
    userTable,
    refreshTokenTable,
    resetCodeTable,
    authAccountTable,
    recoveryCodeTable,
    twoFactorAuthTable,
} from "./schema.js";
import { relations } from "drizzle-orm";

export const userRelations = relations(userTable, ({ many, one }) => ({
    refreshTokens: many(refreshTokenTable),
    resetCodes: many(resetCodeTable),
    authAccounts: many(authAccountTable),
    twoFactorAuth: one(twoFactorAuthTable),
    recoveryCodes: many(recoveryCodeTable),

    workspaces: many(workspaceTable, {
        relationName: "workspace_creator",
    }),

    workspaceMembers: many(workspaceMemberTable),

    workspaceInvitations: many(workspaceInvitationTable, {
        relationName: "workspace_inviter",
    }),

    projects: many(projectTable, {
        relationName: "project_creator",
    }),

    projectMembers: many(projectMemberTable),

    projectInvitations: many(projectInvitationTable, {
        relationName: "project_inviter",
    }),

    views: many(viewTable, {
        relationName: "view_creator",
    }),

    tasks: many(taskTable, {
        relationName: "task_creator",
    }),

    taskMembers: many(taskMemberTable),
    labels: many(labelTable, {
        relationName: "label_creator",
    }),
    comments: many(commentTable, {
        relationName: "comment_author",
    }),
    taskAttachments: many(taskAttachmentTable, {
        relationName: "task_attachment_uploader",
    }),
    taskHistory: many(taskHistoryTable),
}));

export const twoFactorAuthRelations = relations(twoFactorAuthTable, ({ one }) => ({
    user: one(userTable, {
        fields: [twoFactorAuthTable.userId],
        references: [userTable.id],
    }),
}));

export const recoveryCodeRelations = relations(recoveryCodeTable, ({ one }) => ({
    user: one(userTable, {
        fields: [recoveryCodeTable.userId],
        references: [userTable.id],
    }),
}));

export const authAccountRelations = relations(authAccountTable, ({ one }) => ({
    user: one(userTable, {
        fields: [authAccountTable.userId],
        references: [userTable.id],
    }),
}));

export const refreshTokenRelations = relations(refreshTokenTable, ({ one }) => ({
    user: one(userTable, {
        fields: [refreshTokenTable.userId],
        references: [userTable.id],
    }),
}));

export const resetCodeRelations = relations(resetCodeTable, ({ one }) => ({
    user: one(userTable, {
        fields: [resetCodeTable.userId],
        references: [userTable.id],
    }),
}));
