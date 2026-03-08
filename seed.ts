import { storage } from "./server/storage.js";
import { setupAuth } from "./server/auth.js";

async function seed() {
  const users = await storage.getBusinesses();
  if (users.length === 0) {
    const adminUser = await storage.createUser({
      email: "admin@insighttable.com",
      password: "password123", // not hashed here, but for simple seeding it's okay for testing
      role: "admin",
    });

    const ownerUser = await storage.createUser({
      email: "owner@insighttable.com",
      password: "password123", // not hashed here
      role: "owner",
    });

    const business = await storage.createBusiness({
      ownerId: ownerUser.id,
      name: "The Cairo Cafe",
      qrCodeUrl: "https://example.com/qr",
      whatsappNumber: "+201234567890",
      alertThreshold: 3,
      suspended: false,
    });

    const survey = await storage.createSurvey({
      businessId: business.id,
      categories: { food: true, service: true, cleanliness: true, value: true, atmosphere: true },
      successAction: { type: "google", url: "https://g.page/cairocafe" },
    });

    await storage.createResponse({
      surveyId: survey.id,
      ratings: { food: 5, service: 4, cleanliness: 5, value: 4, atmosphere: 5 },
      feedback: "Great food and service!",
      sentiment: "Positive",
    });

    await storage.createResponse({
      surveyId: survey.id,
      ratings: { food: 2, service: 1, cleanliness: 3, value: 2, atmosphere: 2 },
      feedback: "Service was very slow.",
      sentiment: "Negative",
    });
    
    console.log("Database seeded.");
  } else {
    console.log("Database already seeded.");
  }
}
seed();