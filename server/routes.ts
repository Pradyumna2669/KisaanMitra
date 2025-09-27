import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  getSchemeRecommendations, 
  getCropSuggestions, 
  analyzePlantDisease,
  calculateCropProfitability 
} from "./openai";
import { 
  insertFarmerProfileSchema,
  insertGovernmentSchemeSchema,
  insertMarketPriceSchema,
  insertDiseaseDetectionSchema 
} from "@shared/schema";

// Setup multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Farmer profile routes
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getFarmerProfile(userId);
      res.json(profile);
    } catch (error) {
      console.error("Error fetching farmer profile:", error);
      res.status(500).json({ message: "Failed to fetch farmer profile" });
    }
  });

  app.post('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = insertFarmerProfileSchema.parse({
        ...req.body,
        userId
      });

      // Check if profile exists
      const existingProfile = await storage.getFarmerProfile(userId);
      
      let profile;
      if (existingProfile) {
        profile = await storage.updateFarmerProfile(userId, profileData);
      } else {
        profile = await storage.createFarmerProfile(profileData);
      }

      res.json(profile);
    } catch (error) {
      console.error("Error creating/updating farmer profile:", error);
      res.status(400).json({ message: "Failed to save farmer profile" });
    }
  });

  // Government schemes routes
  app.get('/api/schemes', async (req, res) => {
    try {
      const schemes = await storage.getAllSchemes();
      res.json(schemes);
    } catch (error) {
      console.error("Error fetching schemes:", error);
      res.status(500).json({ message: "Failed to fetch government schemes" });
    }
  });

  app.post('/api/schemes/recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getFarmerProfile(userId);
      
      if (!profile) {
        return res.status(400).json({ message: "Farmer profile not found. Please complete your profile first." });
      }

      const schemes = await storage.getAllSchemes();
      const recommendations = await getSchemeRecommendations({
        state: profile.state,
        landSize: profile.landSize,
        crops: profile.crops,
        annualIncome: profile.annualIncome
      }, schemes);

      res.json(recommendations);
    } catch (error) {
      console.error("Error getting scheme recommendations:", error);
      res.status(500).json({ message: "Failed to get scheme recommendations" });
    }
  });

  // Crop suggestions routes
  app.post('/api/crops/suggestions', isAuthenticated, async (req: any, res) => {
    try {
      const { location, soilType, season, landSize } = req.body;
      
      if (!location || !soilType || !season) {
        return res.status(400).json({ message: "Location, soil type, and season are required" });
      }

      const suggestions = await getCropSuggestions(location, soilType, season, landSize || 'small');
      res.json({ suggestions });
    } catch (error) {
      console.error("Error getting crop suggestions:", error);
      res.status(500).json({ message: "Failed to get crop suggestions" });
    }
  });

  // Crop profitability calculator
  app.post('/api/crops/profitability', isAuthenticated, async (req: any, res) => {
    try {
      const { crop, landArea, costs, location } = req.body;
      
      if (!crop || !landArea || !costs || !location) {
        return res.status(400).json({ message: "Crop, land area, costs, and location are required" });
      }

      const analysis = await calculateCropProfitability(crop, landArea, costs, location);
      res.json(analysis);
    } catch (error) {
      console.error("Error calculating crop profitability:", error);
      res.status(500).json({ message: "Failed to calculate crop profitability" });
    }
  });

  // Disease detection routes
  app.post('/api/disease-detection', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!req.file) {
        return res.status(400).json({ message: "Image file is required" });
      }

      // Convert image to base64
      const imageBuffer = fs.readFileSync(req.file.path);
      const base64Image = imageBuffer.toString('base64');

      // Analyze with OpenAI
      const result = await analyzePlantDisease(base64Image);

      // Save detection result
      const detection = await storage.createDiseaseDetection({
        userId,
        imagePath: req.file.path,
        detectedDisease: result.diseaseName,
        confidence: result.confidence.toString(),
        treatment: result.treatment
      });

      // Clean up uploaded file
      fs.unlinkSync(req.file.path);

      res.json({
        ...result,
        id: detection.id
      });
    } catch (error) {
      console.error("Error detecting disease:", error);
      // Clean up uploaded file on error
      if (req.file) {
        try {
          fs.unlinkSync(req.file.path);
        } catch (unlinkError) {
          console.error("Error cleaning up file:", unlinkError);
        }
      }
      res.status(500).json({ message: "Failed to detect disease" });
    }
  });

  app.get('/api/disease-detection/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const detections = await storage.getDiseaseDetections(userId);
      res.json(detections);
    } catch (error) {
      console.error("Error fetching disease detection history:", error);
      res.status(500).json({ message: "Failed to fetch detection history" });
    }
  });

  // Market prices routes
  app.get('/api/market-prices', async (req, res) => {
    try {
      const { state } = req.query;
      const prices = await storage.getMarketPrices(state as string);
      res.json(prices);
    } catch (error) {
      console.error("Error fetching market prices:", error);
      res.status(500).json({ message: "Failed to fetch market prices" });
    }
  });

  // Weather route (placeholder - in real app, integrate with weather API)
  app.get('/api/weather', async (req, res) => {
    try {
      const { location } = req.query;
      
      if (!location) {
        return res.status(400).json({ message: "Location is required" });
      }

      // This would integrate with a real weather API
      const mockWeatherData = {
        location: location,
        temperature: 28,
        condition: "Partly Cloudy",
        humidity: 65,
        rainProbability: 20,
        forecast: [
          { day: "Today", temp: 28, condition: "Partly Cloudy", rain: 20 },
          { day: "Tomorrow", temp: 30, condition: "Sunny", rain: 10 },
          { day: "Day 3", temp: 26, condition: "Cloudy", rain: 60 },
          { day: "Day 4", temp: 24, condition: "Rainy", rain: 80 },
          { day: "Day 5", temp: 27, condition: "Partly Cloudy", rain: 30 },
          { day: "Day 6", temp: 29, condition: "Sunny", rain: 15 },
          { day: "Day 7", temp: 31, condition: "Hot", rain: 5 }
        ]
      };

      res.json(mockWeatherData);
    } catch (error) {
      console.error("Error fetching weather data:", error);
      res.status(500).json({ message: "Failed to fetch weather data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
