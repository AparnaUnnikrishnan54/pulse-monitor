
// import dotenv from "dotenv";
// dotenv.config();
import "dotenv/config";

import express from "express";
import cors from "cors";
import connectDB from "./config/db";
import authRoutes from './routes/authRoutes'
import userRoutes from "./routes/userRoutes";
import monitorRoutes from "./routes/monitorRoutes";
import startMonitoringScheduler from "./services/schedulerService";

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://pulse-monitor-git-main-2026-de46.vercel.app"
    ],
    credentials: true
  })
);
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/monitors", monitorRoutes);






const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
    res.send("API Monitoring Platform is running!");
});

const startServer = async () => {
  try {
    await connectDB();

    startMonitoringScheduler();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();

