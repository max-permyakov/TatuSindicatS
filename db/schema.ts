import { index, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const slots = sqliteTable("availability_slots", {
  id: text("id").primaryKey().notNull(),
  service: text("service").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
}, (table) => [uniqueIndex("unique_availability_slot").on(table.service, table.date, table.time)]);

export const submissions = sqliteTable("studio_submissions", {
  id: text("id").primaryKey().notNull(),
  kind: text("kind").notNull(),
  status: text("status").notNull(),
  name: text("name").notNull(),
  contact: text("contact").notNull(),
  message: text("message").notNull(),
  details: text("details", { mode: "json" }).$type<Record<string, string | string[]>>().notNull(),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("studio_submissions_kind_date").on(table.kind, table.createdAt),
  index("studio_submissions_published").on(table.kind, table.status, table.createdAt),
]);

export const photoLikes = sqliteTable("photo_likes", {
  photo: text("photo").notNull(),
  visitor: text("visitor").notNull(),
}, (table) => [primaryKey({ columns: [table.photo, table.visitor] })]);
