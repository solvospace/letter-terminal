import { projectInvitationTable, projectTable } from "../projects/schema.js";
import { userTable } from "../users/schema.js";
import { workspaceTable, workspaceMemberTable, workspaceInvitationTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const workspaceRelations = relations(workspaceTable, ({ one, many }) => ({
    creator: one(userTable, {
        fields: [workspaceTable.createdBy],
        references: [userTable.id],
        relationName: "workspace_creator",
    }),

    members: many(workspaceMemberTable),
    invitations: many(workspaceInvitationTable),
    projects: many(projectTable),
    projectInvitations: many(projectInvitationTable),
}));

export const workspaceMemberRelations = relations(workspaceMemberTable, ({ one }) => ({
    workspace: one(workspaceTable, {
        fields: [workspaceMemberTable.workspaceId],
        references: [workspaceTable.id],
    }),

    user: one(userTable, {
        fields: [workspaceMemberTable.userId],
        references: [userTable.id],
    }),
}));

export const workspaceInvitationRelations = relations(workspaceInvitationTable, ({ one }) => ({
    workspace: one(workspaceTable, {
        fields: [workspaceInvitationTable.workspaceId],
        references: [workspaceTable.id],
    }),

    inviter: one(userTable, {
        fields: [workspaceInvitationTable.invitedBy],
        references: [userTable.id],
        relationName: "workspace_inviter",
    }),
}));
