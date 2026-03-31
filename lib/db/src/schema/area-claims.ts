import { pgTable, serial, timestamp, integer, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { areasTable } from "./areas";
import { ngos2Table } from "./ngos2";

export const areaClaimsTable = pgTable(
  "area_claims",
  {
    id: serial("id").primaryKey(),
    areaId: integer("area_id").notNull().references(() => areasTable.id, { onDelete: "cascade" }),
    ngoId: integer("ngo_id").notNull().references(() => ngos2Table.id, { onDelete: "cascade" }),
    claimedAt: timestamp("claimed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("area_claims_unique").on(table.areaId, table.ngoId)]
);

export const insertAreaClaimSchema = createInsertSchema(areaClaimsTable).omit({ id: true, claimedAt: true });
export type InsertAreaClaim = z.infer<typeof insertAreaClaimSchema>;
export type AreaClaim = typeof areaClaimsTable.$inferSelect;
