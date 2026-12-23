import { projectTable } from "../projects/schema.js";
import { userTable } from "../users/schema.js";
import { sql } from "drizzle-orm";
import { pgTable, pgEnum, uuid, varchar, text, integer, timestamp, jsonb, index } from "drizzle-orm/pg-core";

export const viewLayoutEnum = pgEnum("view_layout", ["kanban", "list", "table", "calendar", "timeline"]);

export const viewVisibilityEnum = pgEnum("view_visibility", ["private", "shared"]);

export const viewTable = pgTable(
    "views",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        projectId: uuid("project_id")
            .notNull()
            .references(() => projectTable.id, { onDelete: "cascade" }),

        name: varchar("name", { length: 100 }).notNull(),

        description: text("description"),

        layout: viewLayoutEnum("layout").notNull().default("kanban"),

        visibility: viewVisibilityEnum("visibility").notNull().default("shared"),

        filters: jsonb("filters")
            .notNull()
            .default(sql`'{}'::jsonb`),

        sortConfig: jsonb("sort_config")
            .notNull()
            .default(sql`'{}'::jsonb`),

        createdBy: uuid("created_by")
            .notNull()
            .references(() => userTable.id, { onDelete: "restrict" }),

        position: integer("position").notNull().default(0),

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
        index("views_project_id_idx").on(table.projectId),
        index("views_created_by_idx").on(table.createdBy),
        index("views_project_position_idx").on(table.projectId, table.position),
    ],
);
