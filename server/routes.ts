// API Routes - implements all endpoints for the e-waste platform
import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAdmin } from "./replitAuth";
import { insertEwasteSubmissionSchema } from "@shared/schema";

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"));
    }
  },
});

// Helper to calculate tokens based on weight
function calculateTokens(weight: number): number {
  if (weight <= 5) return Math.floor(weight * 10);
  if (weight <= 20) return Math.floor(weight * 15);
  return Math.floor(weight * 25);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware setup
  await setupAuth(app);

  // ============= AUTH ROUTES =============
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

  // ============= USER SUBMISSION ROUTES =============
  
  // Get user's submissions
  app.get("/api/submissions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const submissions = await storage.getUserSubmissions(userId);
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching submissions:", error);
      res.status(500).json({ message: "Failed to fetch submissions" });
    }
  });

  // Create new e-waste submission
  app.post("/api/submissions", isAuthenticated, upload.array("photos", 5), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { itemType, description, estimatedWeight } = req.body;
      const files = req.files as Express.Multer.File[];

      if (!itemType || !estimatedWeight || !files || files.length === 0) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      // Store file paths (in production, upload to cloud storage)
      const photoUrls = files.map(file => `/uploads/${file.filename}`);

      const submission = await storage.createSubmission({
        userId,
        itemType,
        description: description || null,
        estimatedWeight: estimatedWeight.toString(),
        photoUrls,
        status: "pending",
      });

      // Create a pickup request for this submission
      await storage.createPickup({
        submissionId: submission.id,
        userId,
        status: "pending",
      });

      res.json(submission);
    } catch (error) {
      console.error("Error creating submission:", error);
      res.status(500).json({ message: "Failed to create submission" });
    }
  });

  // ============= PICKUP ROUTES =============
  
  // Get user's pickups
  app.get("/api/pickups", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const pickups = await storage.getUserPickups(userId);
      res.json(pickups);
    } catch (error) {
      console.error("Error fetching pickups:", error);
      res.status(500).json({ message: "Failed to fetch pickups" });
    }
  });

  // Get specific pickup (for tracking page)
  app.get("/api/pickups/:id", isAuthenticated, async (req: any, res) => {
    try {
      const pickup = await storage.getPickup(req.params.id);
      
      if (!pickup) {
        return res.status(404).json({ message: "Pickup not found" });
      }

      // Check if user owns this pickup or is admin
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (pickup.userId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(pickup);
    } catch (error) {
      console.error("Error fetching pickup:", error);
      res.status(500).json({ message: "Failed to fetch pickup" });
    }
  });

  // ============= ADMIN ROUTES =============
  
  // Get all users (admin only)
  app.get("/api/admin/users", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Get all submissions (admin only)
  app.get("/api/admin/submissions", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const submissions = await storage.getAllSubmissions();
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching submissions:", error);
      res.status(500).json({ message: "Failed to fetch submissions" });
    }
  });

  // Approve submission and distribute tokens (admin only)
  app.post("/api/admin/submissions/:id/approve", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { actualWeight } = req.body;
      
      if (!actualWeight || actualWeight <= 0) {
        return res.status(400).json({ message: "Valid actual weight is required" });
      }

      const submission = await storage.getSubmission(req.params.id);
      
      if (!submission) {
        return res.status(404).json({ message: "Submission not found" });
      }

      if (submission.status !== "pending") {
        return res.status(400).json({ message: "Submission already processed" });
      }

      // Calculate tokens
      const tokens = calculateTokens(parseFloat(actualWeight));

      // Update submission
      const updatedSubmission = await storage.updateSubmission(req.params.id, {
        status: "approved",
        actualWeight: actualWeight.toString(),
        tokensEarned: tokens,
      });

      // Update user's total tokens
      await storage.updateUserTokens(submission.userId, tokens);

      // Create token record for audit trail
      await storage.createTokenRecord({
        userId: submission.userId,
        submissionId: submission.id,
        amount: tokens,
        reason: `E-waste collection - ${submission.itemType} (${actualWeight}kg)`,
      });

      // Update pickup to scheduled status
      const pickups = await storage.getUserPickups(submission.userId);
      const relatedPickup = pickups.find(p => p.submissionId === submission.id);
      
      if (relatedPickup && relatedPickup.status === "pending") {
        await storage.updatePickup(relatedPickup.id, {
          status: "scheduled",
        });
      }

      res.json(updatedSubmission);
    } catch (error) {
      console.error("Error approving submission:", error);
      res.status(500).json({ message: "Failed to approve submission" });
    }
  });

  // Reject submission (admin only)
  app.post("/api/admin/submissions/:id/reject", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const submission = await storage.getSubmission(req.params.id);
      
      if (!submission) {
        return res.status(404).json({ message: "Submission not found" });
      }

      if (submission.status !== "pending") {
        return res.status(400).json({ message: "Submission already processed" });
      }

      const updatedSubmission = await storage.updateSubmission(req.params.id, {
        status: "rejected",
      });

      // Update related pickup to cancelled
      const pickups = await storage.getUserPickups(submission.userId);
      const relatedPickup = pickups.find(p => p.submissionId === submission.id);
      
      if (relatedPickup) {
        await storage.updatePickup(relatedPickup.id, {
          status: "cancelled",
        });
      }

      res.json(updatedSubmission);
    } catch (error) {
      console.error("Error rejecting submission:", error);
      res.status(500).json({ message: "Failed to reject submission" });
    }
  });

  // Get all pickups (admin only)
  app.get("/api/admin/pickups", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const pickups = await storage.getAllPickups();
      res.json(pickups);
    } catch (error) {
      console.error("Error fetching pickups:", error);
      res.status(500).json({ message: "Failed to fetch pickups" });
    }
  });

  // Update pickup details (admin only)
  app.patch("/api/admin/pickups/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { status, scheduledDate, driverName, driverPhone, completedDate } = req.body;
      
      const pickup = await storage.getPickup(req.params.id);
      
      if (!pickup) {
        return res.status(404).json({ message: "Pickup not found" });
      }

      const updateData: any = {};
      
      if (status) updateData.status = status;
      if (scheduledDate !== undefined) updateData.scheduledDate = scheduledDate ? new Date(scheduledDate) : null;
      if (driverName !== undefined) updateData.driverName = driverName;
      if (driverPhone !== undefined) updateData.driverPhone = driverPhone;
      if (completedDate !== undefined) updateData.completedDate = completedDate ? new Date(completedDate) : null;
      
      // Set estimated arrival for in_transit status
      if (status === "in_transit" && !pickup.estimatedArrival) {
        updateData.estimatedArrival = new Date(Date.now() + 20 * 60 * 1000); // 20 minutes from now
      }

      const updatedPickup = await storage.updatePickup(req.params.id, updateData);
      
      res.json(updatedPickup);
    } catch (error) {
      console.error("Error updating pickup:", error);
      res.status(500).json({ message: "Failed to update pickup" });
    }
  });

  // Serve uploaded files
  app.use("/uploads", (req, res, next) => {
    // In production, this would be served from cloud storage
    next();
  });

  const httpServer = createServer(app);
  return httpServer;
}
