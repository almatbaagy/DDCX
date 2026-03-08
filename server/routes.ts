import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";
import passport from "passport";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const { hashPassword } = setupAuth(app);

  // AUTH ROUTES
  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existingUser = await storage.getUserByEmail(input.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already in use" });
      }
      
      const hashedPassword = await hashPassword(input.password);
      const user = await storage.createUser({
        ...input,
        password: hashedPassword,
      });

      req.login(user, (err) => {
        if (err) return next(err);
        const { password, ...userWithoutPassword } = user;
        res.status(201).json(userWithoutPassword);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      next(err);
    }
  });

  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    const { password, ...userWithoutPassword } = req.user as any;
    res.status(200).json(userWithoutPassword);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.status(200).json({ message: "Logged out successfully" });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const { password, ...userWithoutPassword } = req.user as any;
    res.status(200).json(userWithoutPassword);
  });

  // BUSINESSES
  app.get(api.businesses.list.path, async (req, res) => {
    const businesses = await storage.getBusinesses();
    res.status(200).json(businesses);
  });

  app.get(api.businesses.get.path, async (req, res) => {
    const business = await storage.getBusiness(Number(req.params.id));
    if (!business) return res.status(404).json({ message: "Business not found" });
    res.status(200).json(business);
  });

  app.post(api.businesses.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    try {
      const input = api.businesses.create.input.parse(req.body);
      const business = await storage.createBusiness({
        ...input,
        ownerId: (req.user as any).id,
      });
      res.status(201).json(business);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.put(api.businesses.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    try {
      const input = api.businesses.update.input.parse(req.body);
      const updated = await storage.updateBusiness(Number(req.params.id), input);
      res.status(200).json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  // SURVEYS
  app.get(api.surveys.listByBusiness.path, async (req, res) => {
    const surveys = await storage.getSurveysByBusiness(Number(req.params.businessId));
    res.status(200).json(surveys);
  });

  app.get(api.surveys.get.path, async (req, res) => {
    const survey = await storage.getSurvey(Number(req.params.id));
    if (!survey) return res.status(404).json({ message: "Survey not found" });
    res.status(200).json(survey);
  });

  app.post(api.surveys.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    try {
      const input = api.surveys.create.input.parse(req.body);
      const survey = await storage.createSurvey({
        ...input,
        businessId: Number(req.params.businessId)
      });
      res.status(201).json(survey);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.put(api.surveys.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    try {
      const input = api.surveys.update.input.parse(req.body);
      const updated = await storage.updateSurvey(Number(req.params.id), input);
      res.status(200).json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  // RESPONSES
  app.get(api.responses.listByBusiness.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    const responses = await storage.getResponsesByBusiness(Number(req.params.businessId));
    res.status(200).json(responses);
  });

  app.post(api.responses.submit.path, async (req, res) => {
    try {
      const input = api.responses.submit.input.parse(req.body);
      
      const ratings = input.ratings as Record<string, number>;
      const values = Object.values(ratings);
      const avg = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
      
      let sentiment: "Positive" | "Negative" | "Neutral" = "Neutral";
      if (avg >= 4) sentiment = "Positive";
      else if (avg < 3) sentiment = "Negative";

      const surveys = await storage.getSurveysByBusiness(Number(req.params.businessId));
      if (surveys.length === 0) return res.status(404).json({ message: "No active survey found for this business" });
      const survey = surveys[surveys.length - 1];

      const response = await storage.createResponse({
        surveyId: survey.id,
        ratings: input.ratings,
        feedback: input.feedback || null,
        sentiment
      });
      res.status(201).json(response);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  // ANALYTICS
  app.get(api.analytics.getStats.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    const businessId = Number(req.params.businessId);
    const responses = await storage.getResponsesByBusiness(businessId);
    
    let totalScore = 0;
    let totalRatingsCount = 0;
    
    responses.forEach(r => {
      const ratings = r.ratings as Record<string, number>;
      const values = Object.values(ratings);
      totalScore += values.reduce((a, b) => a + b, 0);
      totalRatingsCount += values.length;
    });

    const averageRating = totalRatingsCount > 0 ? (totalScore / totalRatingsCount) : 0;

    res.status(200).json({
      totalReviews: responses.length,
      averageRating: Number(averageRating.toFixed(1)),
      recentResponses: responses.slice(0, 10)
    });
  });

  return httpServer;
}
