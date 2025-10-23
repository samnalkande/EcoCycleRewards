// Replit Auth integration - includes users and sessions tables
import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  decimal,
  text,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - MANDATORY for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - MANDATORY for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAdmin: integer("is_admin").default(0).notNull(), // 0 = user, 1 = admin
  totalTokens: integer("total_tokens").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// E-waste submissions table
export const ewasteSubmissions = pgTable("ewaste_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  itemType: varchar("item_type", { length: 100 }).notNull(),
  description: text("description"),
  estimatedWeight: decimal("estimated_weight", { precision: 10, scale: 2 }).notNull(), // in kg
  actualWeight: decimal("actual_weight", { precision: 10, scale: 2 }), // set by admin after pickup
  photoUrls: text("photo_urls").array().notNull().default(sql`ARRAY[]::text[]`),
  tokensEarned: integer("tokens_earned").default(0).notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const ewasteSubmissionsRelations = relations(ewasteSubmissions, ({ one, many }) => ({
  user: one(users, {
    fields: [ewasteSubmissions.userId],
    references: [users.id],
  }),
  pickup: one(pickups, {
    fields: [ewasteSubmissions.id],
    references: [pickups.submissionId],
  }),
}));

export const insertEwasteSubmissionSchema = createInsertSchema(ewasteSubmissions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  tokensEarned: true,
  actualWeight: true,
});

export type InsertEwasteSubmission = z.infer<typeof insertEwasteSubmissionSchema>;
export type EwasteSubmission = typeof ewasteSubmissions.$inferSelect;

// Pickups table
export const pickups = pgTable("pickups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  submissionId: varchar("submission_id").notNull().references(() => ewasteSubmissions.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: varchar("status", { length: 50 }).notNull().default("pending"), // pending, scheduled, in_transit, completed, cancelled
  scheduledDate: timestamp("scheduled_date"),
  completedDate: timestamp("completed_date"),
  driverName: varchar("driver_name", { length: 100 }),
  driverPhone: varchar("driver_phone", { length: 20 }),
  estimatedArrival: timestamp("estimated_arrival"),
  address: text("address"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const pickupsRelations = relations(pickups, ({ one }) => ({
  submission: one(ewasteSubmissions, {
    fields: [pickups.submissionId],
    references: [ewasteSubmissions.id],
  }),
  user: one(users, {
    fields: [pickups.userId],
    references: [users.id],
  }),
}));

export const insertPickupSchema = createInsertSchema(pickups).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPickup = z.infer<typeof insertPickupSchema>;
export type Pickup = typeof pickups.$inferSelect;

// Token records table (for audit trail)
export const tokenRecords = pgTable("token_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  submissionId: varchar("submission_id").references(() => ewasteSubmissions.id, { onDelete: 'set null' }),
  amount: integer("amount").notNull(),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tokenRecordsRelations = relations(tokenRecords, ({ one }) => ({
  user: one(users, {
    fields: [tokenRecords.userId],
    references: [users.id],
  }),
  submission: one(ewasteSubmissions, {
    fields: [tokenRecords.submissionId],
    references: [ewasteSubmissions.id],
  }),
}));

export const insertTokenRecordSchema = createInsertSchema(tokenRecords).omit({
  id: true,
  createdAt: true,
});

export type InsertTokenRecord = z.infer<typeof insertTokenRecordSchema>;
export type TokenRecord = typeof tokenRecords.$inferSelect;

export const usersRelations = relations(users, ({ many }) => ({
  submissions: many(ewasteSubmissions),
  pickups: many(pickups),
  tokenRecords: many(tokenRecords),
}));
