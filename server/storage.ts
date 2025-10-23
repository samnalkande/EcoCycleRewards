// Storage layer - using DatabaseStorage referenced from blueprints
import {
  users,
  ewasteSubmissions,
  pickups,
  tokenRecords,
  type User,
  type UpsertUser,
  type EwasteSubmission,
  type InsertEwasteSubmission,
  type Pickup,
  type InsertPickup,
  type TokenRecord,
  type InsertTokenRecord,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserTokens(userId: string, tokensToAdd: number): Promise<void>;

  // E-waste submission operations
  createSubmission(submission: InsertEwasteSubmission): Promise<EwasteSubmission>;
  getSubmission(id: string): Promise<EwasteSubmission | undefined>;
  getUserSubmissions(userId: string): Promise<EwasteSubmission[]>;
  getAllSubmissions(): Promise<EwasteSubmission[]>;
  updateSubmission(id: string, data: Partial<EwasteSubmission>): Promise<EwasteSubmission>;

  // Pickup operations
  createPickup(pickup: InsertPickup): Promise<Pickup>;
  getPickup(id: string): Promise<Pickup | undefined>;
  getUserPickups(userId: string): Promise<Pickup[]>;
  getAllPickups(): Promise<Pickup[]>;
  updatePickup(id: string, data: Partial<Pickup>): Promise<Pickup>;

  // Token record operations
  createTokenRecord(record: InsertTokenRecord): Promise<TokenRecord>;
  getUserTokenRecords(userId: string): Promise<TokenRecord[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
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

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserTokens(userId: string, tokensToAdd: number): Promise<void> {
    const user = await this.getUser(userId);
    if (user) {
      await db
        .update(users)
        .set({
          totalTokens: (user.totalTokens || 0) + tokensToAdd,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
    }
  }

  // E-waste submission operations
  async createSubmission(submission: InsertEwasteSubmission): Promise<EwasteSubmission> {
    const [created] = await db
      .insert(ewasteSubmissions)
      .values(submission)
      .returning();
    return created;
  }

  async getSubmission(id: string): Promise<EwasteSubmission | undefined> {
    const [submission] = await db
      .select()
      .from(ewasteSubmissions)
      .where(eq(ewasteSubmissions.id, id));
    return submission;
  }

  async getUserSubmissions(userId: string): Promise<EwasteSubmission[]> {
    return await db
      .select()
      .from(ewasteSubmissions)
      .where(eq(ewasteSubmissions.userId, userId))
      .orderBy(desc(ewasteSubmissions.createdAt));
  }

  async getAllSubmissions(): Promise<EwasteSubmission[]> {
    return await db
      .select()
      .from(ewasteSubmissions)
      .orderBy(desc(ewasteSubmissions.createdAt));
  }

  async updateSubmission(id: string, data: Partial<EwasteSubmission>): Promise<EwasteSubmission> {
    const [updated] = await db
      .update(ewasteSubmissions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(ewasteSubmissions.id, id))
      .returning();
    return updated;
  }

  // Pickup operations
  async createPickup(pickup: InsertPickup): Promise<Pickup> {
    const [created] = await db
      .insert(pickups)
      .values(pickup)
      .returning();
    return created;
  }

  async getPickup(id: string): Promise<Pickup | undefined> {
    const [pickup] = await db
      .select()
      .from(pickups)
      .where(eq(pickups.id, id));
    return pickup;
  }

  async getUserPickups(userId: string): Promise<Pickup[]> {
    return await db
      .select()
      .from(pickups)
      .where(eq(pickups.userId, userId))
      .orderBy(desc(pickups.createdAt));
  }

  async getAllPickups(): Promise<Pickup[]> {
    return await db
      .select()
      .from(pickups)
      .orderBy(desc(pickups.createdAt));
  }

  async updatePickup(id: string, data: Partial<Pickup>): Promise<Pickup> {
    const [updated] = await db
      .update(pickups)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(pickups.id, id))
      .returning();
    return updated;
  }

  // Token record operations
  async createTokenRecord(record: InsertTokenRecord): Promise<TokenRecord> {
    const [created] = await db
      .insert(tokenRecords)
      .values(record)
      .returning();
    return created;
  }

  async getUserTokenRecords(userId: string): Promise<TokenRecord[]> {
    return await db
      .select()
      .from(tokenRecords)
      .where(eq(tokenRecords.userId, userId))
      .orderBy(desc(tokenRecords.createdAt));
  }
}

export const storage = new DatabaseStorage();
