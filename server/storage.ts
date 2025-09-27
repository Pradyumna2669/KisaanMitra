import {
  users,
  farmerProfiles,
  governmentSchemes,
  marketPrices,
  cropRecommendations,
  diseaseDetections,
  type User,
  type UpsertUser,
  type FarmerProfile,
  type InsertFarmerProfile,
  type GovernmentScheme,
  type InsertGovernmentScheme,
  type MarketPrice,
  type InsertMarketPrice,
  type CropRecommendation,
  type InsertCropRecommendation,
  type DiseaseDetection,
  type InsertDiseaseDetection,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, inArray, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Farmer profile operations
  getFarmerProfile(userId: string): Promise<FarmerProfile | undefined>;
  createFarmerProfile(profile: InsertFarmerProfile): Promise<FarmerProfile>;
  updateFarmerProfile(userId: string, profile: Partial<InsertFarmerProfile>): Promise<FarmerProfile>;
  
  // Government schemes operations
  getAllSchemes(): Promise<GovernmentScheme[]>;
  getSchemesByFilters(filters: {
    state?: string;
    landSize?: string;
    crops?: string[];
    incomeRange?: string;
  }): Promise<GovernmentScheme[]>;
  createScheme(scheme: InsertGovernmentScheme): Promise<GovernmentScheme>;
  
  // Market prices operations
  getMarketPrices(state?: string): Promise<MarketPrice[]>;
  createMarketPrice(price: InsertMarketPrice): Promise<MarketPrice>;
  
  // Crop recommendations operations
  getCropRecommendations(userId: string): Promise<CropRecommendation[]>;
  createCropRecommendation(recommendation: InsertCropRecommendation): Promise<CropRecommendation>;
  
  // Disease detection operations
  getDiseaseDetections(userId: string): Promise<DiseaseDetection[]>;
  createDiseaseDetection(detection: InsertDiseaseDetection): Promise<DiseaseDetection>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Farmer profile operations
  async getFarmerProfile(userId: string): Promise<FarmerProfile | undefined> {
    const [profile] = await db
      .select()
      .from(farmerProfiles)
      .where(eq(farmerProfiles.userId, userId));
    return profile;
  }

  async createFarmerProfile(profile: InsertFarmerProfile): Promise<FarmerProfile> {
    const [newProfile] = await db
      .insert(farmerProfiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async updateFarmerProfile(userId: string, profile: Partial<InsertFarmerProfile>): Promise<FarmerProfile> {
    const [updatedProfile] = await db
      .update(farmerProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(farmerProfiles.userId, userId))
      .returning();
    return updatedProfile;
  }

  // Government schemes operations
  async getAllSchemes(): Promise<GovernmentScheme[]> {
    return await db
      .select()
      .from(governmentSchemes)
      .where(eq(governmentSchemes.isActive, true))
      .orderBy(desc(governmentSchemes.createdAt));
  }

  async getSchemesByFilters(filters: {
    state?: string;
    landSize?: string;
    crops?: string[];
    incomeRange?: string;
  }): Promise<GovernmentScheme[]> {
    let query = db
      .select()
      .from(governmentSchemes)
      .where(eq(governmentSchemes.isActive, true));

    // Apply filters
    const conditions = [eq(governmentSchemes.isActive, true)];

    if (filters.state) {
      // Check if scheme targets this state or targets all states (empty array)
      conditions.push(
        // TODO: Add proper array contains logic when needed
        eq(governmentSchemes.isActive, true)
      );
    }

    return await query.orderBy(desc(governmentSchemes.createdAt));
  }

  async createScheme(scheme: InsertGovernmentScheme): Promise<GovernmentScheme> {
    const [newScheme] = await db
      .insert(governmentSchemes)
      .values(scheme)
      .returning();
    return newScheme;
  }

  // Market prices operations
  async getMarketPrices(state?: string): Promise<MarketPrice[]> {
    let query = db.select().from(marketPrices);
    
    if (state) {
      query = query.where(eq(marketPrices.state, state));
    }
    
    return await query.orderBy(desc(marketPrices.date));
  }

  async createMarketPrice(price: InsertMarketPrice): Promise<MarketPrice> {
    const [newPrice] = await db
      .insert(marketPrices)
      .values(price)
      .returning();
    return newPrice;
  }

  // Crop recommendations operations
  async getCropRecommendations(userId: string): Promise<CropRecommendation[]> {
    return await db
      .select()
      .from(cropRecommendations)
      .where(eq(cropRecommendations.userId, userId))
      .orderBy(desc(cropRecommendations.createdAt));
  }

  async createCropRecommendation(recommendation: InsertCropRecommendation): Promise<CropRecommendation> {
    const [newRecommendation] = await db
      .insert(cropRecommendations)
      .values(recommendation)
      .returning();
    return newRecommendation;
  }

  // Disease detection operations
  async getDiseaseDetections(userId: string): Promise<DiseaseDetection[]> {
    return await db
      .select()
      .from(diseaseDetections)
      .where(eq(diseaseDetections.userId, userId))
      .orderBy(desc(diseaseDetections.createdAt));
  }

  async createDiseaseDetection(detection: InsertDiseaseDetection): Promise<DiseaseDetection> {
    const [newDetection] = await db
      .insert(diseaseDetections)
      .values(detection)
      .returning();
    return newDetection;
  }
}

export const storage = new DatabaseStorage();
