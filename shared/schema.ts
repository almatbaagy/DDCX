import { pgTable, text, serial, integer, boolean, timestamp, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["admin", "owner"]);
export const sentimentEnum = pgEnum("sentiment", ["Positive", "Negative", "Neutral"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull().default("owner"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const businesses = pgTable("businesses", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  qrCodeUrl: text("qr_code_url"),
  whatsappNumber: text("whatsapp_number"),
  alertThreshold: integer("alert_threshold").notNull().default(3),
  suspended: boolean("suspended").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const surveys = pgTable("surveys", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => businesses.id),
  categories: jsonb("categories").notNull(), // e.g., {food: true, service: true, cleanliness: true, value: true, atmosphere: true}
  successAction: jsonb("success_action").notNull(), // e.g., {type: 'google'|'whatsapp', url: string}
  createdAt: timestamp("created_at").defaultNow(),
});

export const responses = pgTable("responses", {
  id: serial("id").primaryKey(),
  surveyId: integer("survey_id").notNull().references(() => surveys.id),
  ratings: jsonb("ratings").notNull(), // e.g., {food: 4, service: 5}
  feedback: text("feedback"),
  sentiment: sentimentEnum("sentiment").notNull(),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

// RELATIONS
export const usersRelations = relations(users, ({ many }) => ({
  businesses: many(businesses),
}));

export const businessesRelations = relations(businesses, ({ one, many }) => ({
  owner: one(users, {
    fields: [businesses.ownerId],
    references: [users.id],
  }),
  surveys: many(surveys),
}));

export const surveysRelations = relations(surveys, ({ one, many }) => ({
  business: one(businesses, {
    fields: [surveys.businessId],
    references: [businesses.id],
  }),
  responses: many(responses),
}));

export const responsesRelations = relations(responses, ({ one }) => ({
  survey: one(surveys, {
    fields: [responses.surveyId],
    references: [surveys.id],
  }),
}));

// SCHEMAS
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertBusinessSchema = createInsertSchema(businesses).omit({ id: true, createdAt: true });
export const insertSurveySchema = createInsertSchema(surveys).omit({ id: true, createdAt: true });
export const insertResponseSchema = createInsertSchema(responses).omit({ id: true, submittedAt: true, sentiment: true });

// TYPES
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;

export type Survey = typeof surveys.$inferSelect;
export type InsertSurvey = z.infer<typeof insertSurveySchema>;

export type Response = typeof responses.$inferSelect;
export type InsertResponse = z.infer<typeof insertResponseSchema>;

// API Request/Response Types
export type LoginRequest = Pick<InsertUser, "email" | "password">;
export type RegisterRequest = Pick<InsertUser, "email" | "password" | "role">;

export type CreateBusinessRequest = Omit<InsertBusiness, "ownerId">;
export type UpdateBusinessRequest = Partial<CreateBusinessRequest> & { suspended?: boolean };

export type CreateSurveyRequest = Omit<InsertSurvey, "businessId">;
export type UpdateSurveyRequest = Partial<CreateSurveyRequest>;

export type SubmitResponseRequest = Omit<InsertResponse, "surveyId">;
