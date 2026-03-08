import { db } from "./db";
import { 
  users, businesses, surveys, responses,
  type User, type InsertUser,
  type Business, type InsertBusiness,
  type Survey, type InsertSurvey,
  type Response, type InsertResponse
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getBusiness(id: number): Promise<Business | undefined>;
  getBusinesses(): Promise<Business[]>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: number, businessUpdate: Partial<InsertBusiness>): Promise<Business>;
  
  getSurvey(id: number): Promise<Survey | undefined>;
  getSurveysByBusiness(businessId: number): Promise<Survey[]>;
  createSurvey(survey: InsertSurvey): Promise<Survey>;
  updateSurvey(id: number, surveyUpdate: Partial<InsertSurvey>): Promise<Survey>;
  
  getResponsesByBusiness(businessId: number): Promise<Response[]>;
  createResponse(response: InsertResponse): Promise<Response>;
  
  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getBusiness(id: number): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async getBusinesses(): Promise<Business[]> {
    return await db.select().from(businesses);
  }

  async createBusiness(business: InsertBusiness): Promise<Business> {
    const [newBusiness] = await db.insert(businesses).values(business).returning();
    return newBusiness;
  }

  async updateBusiness(id: number, businessUpdate: Partial<InsertBusiness>): Promise<Business> {
    const [updated] = await db.update(businesses)
      .set(businessUpdate)
      .where(eq(businesses.id, id))
      .returning();
    return updated;
  }

  async getSurvey(id: number): Promise<Survey | undefined> {
    const [survey] = await db.select().from(surveys).where(eq(surveys.id, id));
    return survey;
  }

  async getSurveysByBusiness(businessId: number): Promise<Survey[]> {
    return await db.select().from(surveys).where(eq(surveys.businessId, businessId));
  }

  async createSurvey(survey: InsertSurvey): Promise<Survey> {
    const [newSurvey] = await db.insert(surveys).values(survey).returning();
    return newSurvey;
  }

  async updateSurvey(id: number, surveyUpdate: Partial<InsertSurvey>): Promise<Survey> {
    const [updated] = await db.update(surveys)
      .set(surveyUpdate)
      .where(eq(surveys.id, id))
      .returning();
    return updated;
  }

  async getResponsesByBusiness(businessId: number): Promise<Response[]> {
    const result = await db.select({
      response: responses
    })
    .from(responses)
    .innerJoin(surveys, eq(responses.surveyId, surveys.id))
    .where(eq(surveys.businessId, businessId))
    .orderBy(desc(responses.submittedAt));
    
    return result.map(r => r.response);
  }

  async createResponse(response: InsertResponse): Promise<Response> {
    const [newResponse] = await db.insert(responses).values(response).returning();
    return newResponse;
  }
}

export const storage = new DatabaseStorage();
