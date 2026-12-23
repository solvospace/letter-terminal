import { projectTable } from "../projects/schema.js";
import { taskTable } from "../tasks/schema.js";
import { panelTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const panelRelations = relations(panelTable, ({ one, many }) => ({
    project: one(projectTable, {
        fields: [panelTable.projectId],
        references: [projectTable.id],
    }),
    tasks: many(taskTable),
}));
