import { users, celebrities, creations, type User, type InsertUser, type Celebrity, type InsertCelebrity, type Creation, type InsertCreation } from "@shared/schema";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";

interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  setUserAsAdmin(id: number): Promise<void>;
  incrementFreeSwaps(id: number): Promise<void>;
  
  getAllCelebrities(): Promise<Celebrity[]>;
  getCelebritiesByCategory(category: string): Promise<Celebrity[]>;
  createCelebrity(insertCelebrity: InsertCelebrity): Promise<Celebrity>;
  
  createCreation(insertCreation: InsertCreation): Promise<Creation>;
  getUserCreations(userId: number): Promise<Creation[]>;
  updateCreationStatus(id: number, status: string, processedImageUrl?: string): Promise<Creation>;
  deleteCreation(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async setUserAsAdmin(id: number): Promise<void> {
    await db.update(users).set({ isAdmin: true }).where(eq(users.id, id));
  }

  async incrementFreeSwaps(id: number): Promise<void> {
    await db.update(users)
      .set({ freeSwapsUsed: sql`${users.freeSwapsUsed} + 1` })
      .where(eq(users.id, id));
  }

  async getAllCelebrities(): Promise<Celebrity[]> {
    return await db.select().from(celebrities).where(eq(celebrities.isActive, true));
  }

  async clearCelebrities(): Promise<void> {
    await db.delete(celebrities);
  }

  async getCelebritiesByCategory(category: string): Promise<Celebrity[]> {
    if (category === "all") {
      return await this.getAllCelebrities();
    }
    return await db.select().from(celebrities)
      .where(eq(celebrities.category, category));
  }

  async createCreation(insertCreation: InsertCreation): Promise<Creation> {
    const [creation] = await db
      .insert(creations)
      .values(insertCreation)
      .returning();
    return creation;
  }

  async getUserCreations(userId: number): Promise<Creation[]> {
    return await db.select().from(creations).where(eq(creations.userId, userId));
  }

  async updateCreationStatus(id: number, status: string, processedImageUrl?: string): Promise<Creation> {
    const updateData: any = { status, updatedAt: new Date() };
    if (processedImageUrl) {
      updateData.processedImageUrl = processedImageUrl;
    }
    
    const [creation] = await db
      .update(creations)
      .set(updateData)
      .where(eq(creations.id, id))
      .returning();
    return creation;
  }

  async deleteCreation(id: number): Promise<void> {
    await db.delete(creations).where(eq(creations.id, id));
  }

  async createCelebrity(insertCelebrity: InsertCelebrity): Promise<Celebrity> {
    const [celebrity] = await db
      .insert(celebrities)
      .values(insertCelebrity)
      .returning();
    return celebrity;
  }
}

export const storage = new DatabaseStorage();