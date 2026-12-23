import { projectTable } from "../projects/schema.js";
import { userTable } from "../users/schema.js";
import { viewTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const viewRelations = relations(viewTable, ({ one }) => ({
    project: one(projectTable, {
        fields: [viewTable.projectId],
        references: [projectTable.id],
    }),

    creator: one(userTable, {
        fields: [viewTable.createdBy],
        references: [userTable.id],
        relationName: "view_creator",
    }),
}));
