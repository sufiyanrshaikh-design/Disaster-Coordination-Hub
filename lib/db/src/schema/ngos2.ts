import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ngos2Table = pgTable("ngos2", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  contact: text("contact").notNull(),
  resources: text("resources").notNull(),
  color: text("color").notNull().default("#3b82f6"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertNgo2Schema = createInsertSchema(ngos2Table).omit({ id: true, createdAt: true });
export type InsertNgo2 = z.infer<typeof insertNgo2Schema>;
export type Ngo2 = typeof ngos2Table.$inferSelect;
