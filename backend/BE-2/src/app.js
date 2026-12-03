import express from "express";
import cors from "cors";
import prisma from "./config/db.js";

const app = express();

app.use(cors());
app.use(express.json());

// Basic health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WorkTrack BE-2 server is running",
  });
});

// Database health check
app.get("/health/db", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "PostgreSQL database connected successfully",
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

export default app;