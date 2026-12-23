import { userTable } from "../users/schema.js";
import { sql } from "drizzle-orm";
import { pgTable, pgEnum, uuid, varchar, text, timestamp } from "drizzle-orm/pg-core";

export const defaultProjectAccessEnum = pgEnum("default_project_access", ["all_members", "assigned_only"]);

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
