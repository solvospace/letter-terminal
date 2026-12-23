import { panelTable } from "../panels/schema.js";
import { labelTable } from "../tasks/labels/schema.js";
import { taskTable } from "../tasks/schema.js";
import { userTable } from "../users/schema.js";
import { viewTable } from "../views/schema.js";
import { workspaceTable } from "../workspaces/schema.js";
import { projectTable, projectMemberTable, projectInvitationTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const projectRelations = relations(projectTable, ({ one, many }) => ({
    workspace: one(workspaceTable, {
        fields: [projectTable.workspaceId],
        references: [workspaceTable.id],
    }),

    creator: one(userTable, {
        fields: [projectTable.createdBy],
        references: [userTable.id],
        relationName: "project_creator",
    }),

    members: many(projectMemberTable),

    invitations: many(projectInvitationTable),

    views: many(viewTable),
    panels: many(panelTable),
    tasks: many(taskTable),
    labels: many(labelTable),
}));

export const projectMemberRelations = relations(projectMemberTable, ({ one }) => ({
    workspace: one(workspaceTable, {
        fields: [projectMemberTable.workspaceId],
        references: [workspaceTable.id],
    }),

    project: one(projectTable, {
        fields: [projectMemberTable.workspaceId, projectMemberTable.projectId],
        references: [projectTable.workspaceId, projectTable.id],
    }),

    user: one(userTable, {
        fields: [projectMemberTable.userId],
        references: [userTable.id],
    }),
}));

export const projectInvitationRelations = relations(projectInvitationTable, ({ one }) => ({
    workspace: one(workspaceTable, {
        fields: [projectInvitationTable.workspaceId],
        references: [workspaceTable.id],
    }),

    project: one(projectTable, {
        fields: [projectInvitationTable.workspaceId, projectInvitationTable.projectId],
        references: [projectTable.workspaceId, projectTable.id],
    }),

    inviter: one(userTable, {
        fields: [projectInvitationTable.invitedBy],
        references: [userTable.id],
        relationName: "project_inviter",
    }),
}));
