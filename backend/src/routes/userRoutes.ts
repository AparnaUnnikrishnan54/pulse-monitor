import express from "express";
import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/profile", authenticate, (req, res) => {

    res.status(200).json({
        message: "Protected route accessed successfully",
        userId: req.userId
    });

});

export default router;