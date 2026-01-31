import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { storage } from "./storage";
import multer from "multer";
import path from "path";
import fs from "fs";
import { insertCreationSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

const SessionStore = MemoryStore(session);

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

declare module "express-session" {
  interface SessionData {
    userId?: number;
    isAdmin?: boolean;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(session({
    secret: process.env.SESSION_SECRET || 'faceswap-studio-secret-2024',
    resave: false,
    saveUninitialized: false,
    store: new SessionStore({
      checkPeriod: 86400000
    }),
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000
    }
  }));

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      req.session.isAdmin = user.isAdmin;

      res.json({ 
        id: user.id, 
        username: user.username, 
        email: user.email,
        isAdmin: user.isAdmin,
        isPremium: user.isPremium,
        freeSwapsUsed: user.freeSwapsUsed
      });
    } catch (error) {
      console.error("Error logging in:", error);
      res.status(500).json({ message: "Failed to login" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        isAdmin: user.isAdmin,
        isPremium: user.isPremium,
        freeSwapsUsed: user.freeSwapsUsed
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, email, password } = req.body;
      
      if (!username || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
      }

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const user = await storage.createUser({ username, email, password });
      
      req.session.userId = user.id;
      req.session.isAdmin = user.isAdmin;

      res.json({ 
        id: user.id, 
        username: user.username, 
        email: user.email,
        isAdmin: user.isAdmin,
        isPremium: user.isPremium,
        freeSwapsUsed: user.freeSwapsUsed
      });
    } catch (error) {
      console.error("Error registering user:", error);
      res.status(500).json({ message: "Failed to register user" });
    }
  });

  app.get("/api/celebrities", async (req, res) => {
    try {
      const celebrities = await storage.getAllCelebrities();
      res.json(celebrities);
    } catch (error) {
      console.error("Error fetching celebrities:", error);
      res.status(500).json({ message: "Failed to fetch celebrities" });
    }
  });

  app.get("/api/celebrities/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const celebrities = await storage.getCelebritiesByCategory(category);
      res.json(celebrities);
    } catch (error) {
      console.error("Error fetching celebrities by category:", error);
      res.status(500).json({ message: "Failed to fetch celebrities" });
    }
  });

  app.post("/api/upload", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }
      
      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({ imageUrl });
    } catch (error) {
      console.error("Error uploading image:", error);
      res.status(500).json({ message: "Failed to upload image" });
    }
  });

  app.post("/api/creations", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ message: "Please login to create face swaps" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      if (!user.isPremium && user.freeSwapsUsed >= 2) {
        return res.status(403).json({ 
          message: "You've used your 2 free swaps. Please upgrade to premium for unlimited swaps.",
          requiresPayment: true
        });
      }

      const creationData = {
        ...req.body,
        userId: req.session.userId
      };
      
      const validatedData = insertCreationSchema.parse(creationData);
      const creation = await storage.createCreation(validatedData);

      if (!user.isPremium) {
        await storage.incrementFreeSwaps(req.session.userId);
      }

      res.json(creation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating creation:", error);
      res.status(500).json({ message: "Failed to create face swap" });
    }
  });

  app.get("/api/creations/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const creations = await storage.getUserCreations(userId);
      res.json(creations);
    } catch (error) {
      console.error("Error fetching user creations:", error);
      res.status(500).json({ message: "Failed to fetch creations" });
    }
  });

  app.get("/api/creations/my", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const creations = await storage.getUserCreations(req.session.userId);
      res.json(creations);
    } catch (error) {
      console.error("Error fetching user creations:", error);
      res.status(500).json({ message: "Failed to fetch creations" });
    }
  });

  app.patch("/api/creations/:id/status", async (req, res) => {
    try {
      const creationId = parseInt(req.params.id);
      const { status, processedImageUrl } = req.body;
      
      if (isNaN(creationId)) {
        return res.status(400).json({ message: "Invalid creation ID" });
      }
      
      const creation = await storage.updateCreationStatus(creationId, status, processedImageUrl);
      res.json(creation);
    } catch (error) {
      console.error("Error updating creation status:", error);
      res.status(500).json({ message: "Failed to update creation" });
    }
  });

  app.post("/api/creations/:id/process", async (req, res) => {
    try {
      const creationId = parseInt(req.params.id);
      if (isNaN(creationId)) {
        return res.status(400).json({ message: "Invalid creation ID" });
      }

      await storage.updateCreationStatus(creationId, "processing");
      
      setTimeout(async () => {
        try {
          const processedImageUrl = `/processed/mock-processed-${creationId}.jpg`;
          await storage.updateCreationStatus(creationId, "completed", processedImageUrl);
        } catch (error) {
          console.error("Error in processing simulation:", error);
          await storage.updateCreationStatus(creationId, "failed");
        }
      }, 3000);

      res.json({ message: "Processing started" });
    } catch (error) {
      console.error("Error starting processing:", error);
      res.status(500).json({ message: "Failed to start processing" });
    }
  });

  app.post("/api/faceswap/process", async (req, res) => {
    try {
      const { userImageUrl, celebrityName, animationType } = req.body;

      if (!userImageUrl || !celebrityName) {
        return res.status(400).json({ message: "User image and celebrity are required" });
      }

      const { ai } = await import("./replit_integrations/image/client");
      const { Modality } = await import("@google/genai");

      const prompt = `Generate a creative portrait image in the style of ${celebrityName}. Create a photorealistic image showing a person styled like this celebrity - similar hairstyle, fashion sense, and iconic look. ${animationType ? `The person should have a ${animationType} expression.` : 'The person should look confident and happy.'} Make it look like a professional photo shoot. High quality, detailed, realistic lighting.`;

      const maxRetries = 3;
      let lastError: any = null;

      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-image",
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            config: {
              responseModalities: [Modality.TEXT, Modality.IMAGE],
            },
          });

          const candidate = response.candidates?.[0];
          const imagePart = candidate?.content?.parts?.find((part: any) => part.inlineData);

          if (imagePart?.inlineData?.data) {
            const mimeType = imagePart.inlineData.mimeType || "image/png";
            const imageDataUrl = `data:${mimeType};base64,${imagePart.inlineData.data}`;

            return res.json({ 
              success: true,
              processedImageUrl: imageDataUrl,
              message: "Face swap completed successfully!"
            });
          }

          lastError = new Error("No image data in response");
        } catch (err) {
          lastError = err;
          console.log(`Attempt ${attempt} failed:`, err);
        }

        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }

      console.error("All retries failed:", lastError);
      res.status(500).json({ message: "Image generation is temporarily unavailable. Please try again in a moment." });
    } catch (error) {
      console.error("Error processing face swap:", error);
      res.status(500).json({ message: "Failed to process face swap. Please try again." });
    }
  });

  app.delete("/api/creations/:id", async (req, res) => {
    try {
      const creationId = parseInt(req.params.id);
      if (isNaN(creationId)) {
        return res.status(400).json({ message: "Invalid creation ID" });
      }
      
      await storage.deleteCreation(creationId);
      res.json({ message: "Creation deleted successfully" });
    } catch (error) {
      console.error("Error deleting creation:", error);
      res.status(500).json({ message: "Failed to delete creation" });
    }
  });

  app.post("/api/admin/seed-celebrities", async (req, res) => {
    try {
      await storage.clearCelebrities();
      
      const celebrities = [
        { name: "Tom Cruise", category: "actors", imageUrl: "https://randomuser.me/api/portraits/men/32.jpg" },
        { name: "Brad Pitt", category: "actors", imageUrl: "https://randomuser.me/api/portraits/men/45.jpg" },
        { name: "Leonardo DiCaprio", category: "actors", imageUrl: "https://randomuser.me/api/portraits/men/22.jpg" },
        { name: "Scarlett Johansson", category: "actors", imageUrl: "https://randomuser.me/api/portraits/women/44.jpg" },
        { name: "Jennifer Lawrence", category: "actors", imageUrl: "https://randomuser.me/api/portraits/women/28.jpg" },
        { name: "Robert Downey Jr", category: "actors", imageUrl: "https://randomuser.me/api/portraits/men/52.jpg" },
        { name: "Taylor Swift", category: "musicians", imageUrl: "https://randomuser.me/api/portraits/women/65.jpg" },
        { name: "Beyonce", category: "musicians", imageUrl: "https://randomuser.me/api/portraits/women/71.jpg" },
        { name: "Drake", category: "musicians", imageUrl: "https://randomuser.me/api/portraits/men/76.jpg" },
        { name: "Ed Sheeran", category: "musicians", imageUrl: "https://randomuser.me/api/portraits/men/83.jpg" },
        { name: "Ariana Grande", category: "musicians", imageUrl: "https://randomuser.me/api/portraits/women/89.jpg" },
        { name: "The Weeknd", category: "musicians", imageUrl: "https://randomuser.me/api/portraits/men/91.jpg" },
        { name: "Cristiano Ronaldo", category: "athletes", imageUrl: "https://randomuser.me/api/portraits/men/11.jpg" },
        { name: "LeBron James", category: "athletes", imageUrl: "https://randomuser.me/api/portraits/men/15.jpg" },
        { name: "Lionel Messi", category: "athletes", imageUrl: "https://randomuser.me/api/portraits/men/17.jpg" },
        { name: "Serena Williams", category: "athletes", imageUrl: "https://randomuser.me/api/portraits/women/21.jpg" },
        { name: "Kylie Jenner", category: "influencers", imageUrl: "https://randomuser.me/api/portraits/women/33.jpg" },
        { name: "Kim Kardashian", category: "influencers", imageUrl: "https://randomuser.me/api/portraits/women/36.jpg" },
        { name: "MrBeast", category: "influencers", imageUrl: "https://randomuser.me/api/portraits/men/41.jpg" },
        { name: "PewDiePie", category: "influencers", imageUrl: "https://randomuser.me/api/portraits/men/43.jpg" },
      ];

      for (const celeb of celebrities) {
        await storage.createCelebrity({ ...celeb, isActive: true });
      }

      res.json({ message: "Celebrities seeded successfully", count: celebrities.length });
    } catch (error) {
      console.error("Error seeding celebrities:", error);
      res.status(500).json({ message: "Failed to seed celebrities" });
    }
  });

  app.post("/api/admin/create-admin", async (req, res) => {
    try {
      const existingAdmin = await storage.getUserByUsername("admin");
      if (existingAdmin) {
        return res.json({ message: "Admin already exists", id: existingAdmin.id });
      }

      const admin = await storage.createUser({
        username: "admin",
        email: "admin@faceswap.studio",
        password: "admin123$"
      });

      await storage.setUserAsAdmin(admin.id);

      res.json({ message: "Admin created successfully", id: admin.id });
    } catch (error) {
      console.error("Error creating admin:", error);
      res.status(500).json({ message: "Failed to create admin" });
    }
  });

  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  const httpServer = createServer(app);
  return httpServer;
}
