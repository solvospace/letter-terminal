import { userTable } from "../users/schema.js";
import { workspaceTable } from "./schema.js";
import { relations } from "drizzle-orm";

export const workspaceRelations = relations(workspaceTable, ({ one }) => ({
    creator: one(userTable, {
        fields: [workspaceTable.createdBy],
        references: [userTable.id],
    }),
}));
