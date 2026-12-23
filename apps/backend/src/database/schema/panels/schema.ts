import { projectTable } from "../projects/schema.js";
import { sql } from "drizzle-orm";
import { pgTable, uuid, varchar, text, integer, boolean, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";

export const panelTable = pgTable(
    "panels",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`uuidv7()`),

        projectId: uuid("project_id")
            .notNull()
            .references(() => projectTable.id, { onDelete: "cascade" }),

        name: varchar("name", { length: 100 }).notNull(),

        description: text("description"),

        position: integer("position").notNull().default(0),

        isArchived: boolean("is_archived").notNull().default(false),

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
        uniqueIndex("panels_project_id_id_unique").on(table.projectId, table.id),
        index("panels_project_id_idx").on(table.projectId),
        index("panels_project_position_idx").on(table.projectId, table.position),
    ],
);
