import express from "express";
import { createMonitor,getAllMonitors,getMonitorById,updateMonitor,deleteMonitor,runMonitorCheck,getMonitorHistory,getMonitorUptime,pauseMonitor,resumeMonitor ,getMonitorResponseStats} from "../controllers/monitorController";
import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/", authenticate, createMonitor);
router.get("/", authenticate, getAllMonitors);
router.get("/:id", authenticate, getMonitorById);
router.put("/:id", authenticate, updateMonitor);
router.delete("/:id", authenticate, deleteMonitor);
router.post("/:id/check", authenticate, runMonitorCheck);
router.get("/:id/history", authenticate, getMonitorHistory);
router.get("/:id/uptime", authenticate, getMonitorUptime);
router.patch("/:id/pause", authenticate, pauseMonitor);
router.patch("/:id/resume", authenticate, resumeMonitor);
router.get("/:id/response-stats",authenticate,getMonitorResponseStats);



export default router;