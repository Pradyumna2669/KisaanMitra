import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Farmer profiles table
export const farmerProfiles = pgTable("farmer_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  state: varchar("state").notNull(),
  landSize: varchar("land_size").notNull(), // 'marginal', 'small', 'medium', 'large'
  crops: text("crops").array().notNull().default(sql`'{}'::text[]`),
  annualIncome: varchar("annual_income").notNull(),
  language: varchar("language").notNull().default('en'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Government schemes table
export const governmentSchemes = pgTable("government_schemes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  nameHi: varchar("name_hi"),
  nameMr: varchar("name_mr"),
  description: text("description").notNull(),
  descriptionHi: text("description_hi"),
  descriptionMr: text("description_mr"),
  category: varchar("category").notNull(),
  eligibilityCriteria: text("eligibility_criteria").notNull(),
  eligibilityCriteriaHi: text("eligibility_criteria_hi"),
  eligibilityCriteriaMr: text("eligibility_criteria_mr"),
  benefits: text("benefits").notNull(),
  benefitsHi: text("benefits_hi"),
  benefitsMr: text("benefits_mr"),
  officialUrl: varchar("official_url"),
  targetStates: text("target_states").array().default(sql`'{}'::text[]`),
  targetLandSizes: text("target_land_sizes").array().default(sql`'{}'::text[]`),
  targetCrops: text("target_crops").array().default(sql`'{}'::text[]`),
  targetIncomeRanges: text("target_income_ranges").array().default(sql`'{}'::text[]`),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Market prices table
export const marketPrices = pgTable("market_prices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  crop: varchar("crop").notNull(),
  state: varchar("state").notNull(),
  market: varchar("market").notNull(),
  pricePerQuintal: decimal("price_per_quintal", { precision: 10, scale: 2 }).notNull(),
  unit: varchar("unit").default('quintal'),
  date: timestamp("date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Crop recommendations table
export const cropRecommendations = pgTable("crop_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  recommendedCrops: jsonb("recommended_crops").notNull(),
  reasoning: text("reasoning").notNull(),
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Disease detection results table
export const diseaseDetections = pgTable("disease_detections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  imagePath: varchar("image_path"),
  detectedDisease: varchar("detected_disease"),
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  treatment: text("treatment"),
  treatmentHi: text("treatment_hi"),
  treatmentMr: text("treatment_mr"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertFarmerProfile = typeof farmerProfiles.$inferInsert;
export type FarmerProfile = typeof farmerProfiles.$inferSelect;
export type InsertGovernmentScheme = typeof governmentSchemes.$inferInsert;
export type GovernmentScheme = typeof governmentSchemes.$inferSelect;
export type InsertMarketPrice = typeof marketPrices.$inferInsert;
export type MarketPrice = typeof marketPrices.$inferSelect;
export type InsertCropRecommendation = typeof cropRecommendations.$inferInsert;
export type CropRecommendation = typeof cropRecommendations.$inferSelect;
export type InsertDiseaseDetection = typeof diseaseDetections.$inferInsert;
export type DiseaseDetection = typeof diseaseDetections.$inferSelect;

// Zod schemas for validation
export const insertFarmerProfileSchema = createInsertSchema(farmerProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGovernmentSchemeSchema = createInsertSchema(governmentSchemes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMarketPriceSchema = createInsertSchema(marketPrices).omit({
  id: true,
  createdAt: true,
});

export const insertCropRecommendationSchema = createInsertSchema(cropRecommendations).omit({
  id: true,
  createdAt: true,
});

export const insertDiseaseDetectionSchema = createInsertSchema(diseaseDetections).omit({
  id: true,
  createdAt: true,
});
