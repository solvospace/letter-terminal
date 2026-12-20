import { sql } from "drizzle-orm";
import { pgSchema, uuid, varchar, timestamp } from "drizzle-orm/pg-core";

export const organizationSchema = pgSchema("organization");

export const organizationTable = organizationSchema.table("organizations", {
    id: uuid("id")
        .primaryKey()
        .default(sql`uuidv7()`),

    name: varchar("name").notNull().unique(),
    description: varchar("description"),
    createdAt: timestamp("created_at", { precision: 6, withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { precision: 6, withTimezone: true })
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});
