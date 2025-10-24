import express from "express";
import { 
  getAllVideos, 
  getVideoById, 
  createVideo, 
  updateVideo, 
  deleteVideo,
  getVideosByLesson,
  searchVideos,
  addSubtitles,
  addWordDefinition,
  getWordDefinition,
  getYouTubeSubtitles,
  createVideoFromYouTube,
  getYouTubeStreamUrl
} from "../controllers/videoController";
import { authMiddleware, allowTeacherOrAdmin } from "../middleware/auth";

const router = express.Router();

// 👨‍🎓 Student & Teacher đều xem được danh sách video
router.get("/", authMiddleware, getAllVideos);
router.get("/search", authMiddleware, searchVideos);
router.get("/:id", authMiddleware, getVideoById);
router.get("/lesson/:lessonId", authMiddleware, getVideosByLesson);

// 👨‍🏫 Teacher & Admin CRUD video
router.post("/", authMiddleware, allowTeacherOrAdmin, createVideo);
router.put("/:id", authMiddleware, allowTeacherOrAdmin, updateVideo);
router.delete("/:id", authMiddleware, allowTeacherOrAdmin, deleteVideo);

// 📝 Subtitle and Dictionary Management
router.post("/:id/subtitles", authMiddleware, allowTeacherOrAdmin, addSubtitles);
router.post("/:id/words", authMiddleware, allowTeacherOrAdmin, addWordDefinition);
router.get("/words/:word", authMiddleware, getWordDefinition);

// 🎬 YouTube Integration
router.post("/youtube/subtitles", authMiddleware, allowTeacherOrAdmin, getYouTubeSubtitles);
router.post("/youtube/create", authMiddleware, allowTeacherOrAdmin, createVideoFromYouTube);
router.post("/youtube/stream", authMiddleware, getYouTubeStreamUrl);  // 🔥 NEW: Extract stream URL (accessible by all authenticated users)

export default router;



