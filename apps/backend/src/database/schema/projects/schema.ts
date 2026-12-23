import { userTable } from "../users/schema.js";
import { workspaceMemberTable, workspaceTable } from "../workspaces/schema.js";
import { sql } from "drizzle-orm";
import { pgTable, pgEnum, uuid, varchar, text, timestamp, uniqueIndex, index, foreignKey } from "drizzle-orm/pg-core";

export const projectRoleEnum = pgEnum("project_role", ["admin", "member", "viewer"]);
export const projectInvitationStatusEnum = pgEnum("project_invitation_status", [
    "pending",
    "accepted",
    "declined",
    "expired",
    "revoked",
]);

export const projectTable = pgTable(
    "projects",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        workspaceId: uuid("workspace_id")
            .notNull()
            .references(() => workspaceTable.id, {
                onDelete: "cascade",
            }),

        name: varchar("name", { length: 100 }).notNull(),

        description: text("description"),

        createdBy: uuid("created_by")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "restrict",
            }),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),

        updatedAt: timestamp("updated_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        index("projects_workspace_id_idx").on(table.workspaceId),
        index("projects_created_by_idx").on(table.createdBy),
        index("project_members_workspace_id_idx").on(table.workspaceId),
        uniqueIndex("projects_workspace_id_id_unique").on(table.workspaceId, table.id),
    ],
);

export const projectMemberTable = pgTable(
    "project_members",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        workspaceId: uuid("workspace_id").notNull(),

        projectId: uuid("project_id").notNull(),

        userId: uuid("user_id").notNull(),

        role: projectRoleEnum("role").notNull().default("member"),

        joinedAt: timestamp("joined_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        uniqueIndex("project_members_project_user_unique").on(table.projectId, table.userId),

        index("project_members_user_id_idx").on(table.userId),

        index("project_members_workspace_id_idx").on(table.workspaceId),

        foreignKey({
            columns: [table.workspaceId, table.projectId],
            foreignColumns: [projectTable.workspaceId, projectTable.id],
            name: "project_members_workspace_project_fk",
        }).onDelete("cascade"),

        foreignKey({
            columns: [table.workspaceId, table.userId],
            foreignColumns: [workspaceMemberTable.workspaceId, workspaceMemberTable.userId],
            name: "project_members_workspace_user_fk",
        }).onDelete("cascade"),
    ],
);

export const projectInvitationTable = pgTable(
    "project_invitations",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        workspaceId: uuid("workspace_id")
            .notNull()
            .references(() => workspaceTable.id, {
                onDelete: "cascade",
            }),

        projectId: uuid("project_id").notNull(),

        email: varchar("email", { length: 320 }).notNull(),

        role: projectRoleEnum("role").notNull().default("member"),

        tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),

        invitedBy: uuid("invited_by")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "restrict",
            }),

        status: projectInvitationStatusEnum("status").notNull().default("pending"),

        expiresAt: timestamp("expires_at", {
            precision: 6,
            withTimezone: true,
        }).notNull(),

        acceptedAt: timestamp("accepted_at", {
            precision: 6,
            withTimezone: true,
        }),

        createdAt: timestamp("created_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        uniqueIndex("project_invitations_pending_unique")
            .on(table.projectId, sql`lower(${table.email})`)
            .where(sql`${table.status} = 'pending'`),

        index("project_invitations_workspace_id_idx").on(table.workspaceId),

        index("project_invitations_project_id_idx").on(table.projectId),

        index("project_invitations_email_idx").on(sql`lower(${table.email})`),

        foreignKey({
            columns: [table.workspaceId, table.projectId],
            foreignColumns: [projectTable.workspaceId, projectTable.id],
            name: "project_invitations_workspace_project_fk",
        }).onDelete("cascade"),
    ],
);
