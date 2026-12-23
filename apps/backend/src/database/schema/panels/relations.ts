import { projectTable } from "../projects/schema.js";
import { panelTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const panelRelations = relations(panelTable, ({ one }) => ({
    project: one(projectTable, {
        fields: [panelTable.projectId],
        references: [projectTable.id],
    }),
}));
