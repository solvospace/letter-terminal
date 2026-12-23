import { userTable } from "../users/schema.js";
import { sql } from "drizzle-orm";
import { pgTable, pgEnum, uuid, varchar, text, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";

export const defaultProjectAccessEnum = pgEnum("default_project_access", ["all_members", "assigned_only"]);
export const workspaceRoleEnum = pgEnum("workspace_role", ["owner", "admin", "member", "guest"]);
export const workspaceInvitationStatusEnum = pgEnum("workspace_invitation_status", [
    "pending",
    "accepted",
    "declined",
    "expired",
    "revoked",
]);
export const workspaceInvitationRoleEnum = pgEnum("workspace_invitation_role", ["admin", "member", "guest"]);

export const workspaceTable = pgTable("workspaces", {
    id: uuid("id")
        .primaryKey()
        .default(sql`uuidv7()`),

    name: varchar("name", { length: 100 }).notNull(),

    description: text("description"),

    createdBy: uuid("created_by")
        .notNull()
        .references(() => userTable.id, {
            onDelete: "restrict",
        }),

    defaultProjectAccess: defaultProjectAccessEnum("default_project_access").notNull().default("assigned_only"),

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
});

export const workspaceMemberTable = pgTable(
    "workspace_members",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        workspaceId: uuid("workspace_id")
            .notNull()
            .references(() => workspaceTable.id, {
                onDelete: "cascade",
            }),

        userId: uuid("user_id")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "cascade",
            }),

        role: workspaceRoleEnum("role").notNull().default("member"),

        joinedAt: timestamp("joined_at", {
            precision: 6,
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        uniqueIndex("workspace_members_workspace_user_unique").on(table.workspaceId, table.userId),
        index("workspace_members_user_id_idx").on(table.userId),
    ],
);

export const workspaceInvitationTable = pgTable(
    "workspace_invitations",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        workspaceId: uuid("workspace_id")
            .notNull()
            .references(() => workspaceTable.id, {
                onDelete: "cascade",
            }),

        email: varchar("email", { length: 320 }).notNull(),

        role: workspaceInvitationRoleEnum("role").notNull().default("member"),

        tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),

        invitedBy: uuid("invited_by")
            .notNull()
            .references(() => userTable.id, {
                onDelete: "restrict",
            }),

        status: workspaceInvitationStatusEnum("status").notNull().default("pending"),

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
        index("workspace_invitations_workspace_id_idx").on(table.workspaceId),

        index("workspace_invitations_email_idx").on(sql`lower(${table.email})`),

        uniqueIndex("workspace_invitations_pending_unique")
            .on(table.workspaceId, sql`lower(${table.email})`)
            .where(sql`${table.status} = 'pending'`),
    ],
);
