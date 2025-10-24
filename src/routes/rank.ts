import express from "express";
import { updateProgress, getLeaderboard } from "../controllers/rankController";
import { authMiddleware, isStudent } from "../middleware/auth";

const router = express.Router();

// Cập nhật tiến trình học viên (cộng điểm, hoàn thành bài học)
router.post("/progress", authMiddleware, isStudent, updateProgress);

// Bảng xếp hạng học viên
router.get("/", authMiddleware, getLeaderboard);
router.get("/leaderboard", authMiddleware, getLeaderboard);
router.get("/top", authMiddleware, getLeaderboard);

export default router;
