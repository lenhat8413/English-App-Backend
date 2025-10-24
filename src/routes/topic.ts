import express from "express";
import {
  getTopicsByLesson,
  createTopic,
  updateTopic,
  deleteTopic,
  togglePublish,
} from "../controllers/topicController";
import { authMiddleware, isTeacher, allowTeacherOrAdmin } from "../middleware/auth";

const router = express.Router();

/* ---------- Public / Student ---------- */
// 👩‍🎓 Học viên có thể xem danh sách topic theo bài học
router.get("/:lessonId", authMiddleware, getTopicsByLesson);

/* ---------- Teacher & Admin ---------- */
// 👨‍🏫 Tạo mới topic
router.post("/", authMiddleware, isTeacher, createTopic);

// 👨‍🏫 Cập nhật topic
router.put("/:id", authMiddleware, isTeacher, updateTopic);

// 👑 Admin hoặc giảng viên xóa topic
router.delete("/:id", authMiddleware, allowTeacherOrAdmin, deleteTopic);

// 👑 Admin hoặc giảng viên đổi trạng thái xuất bản
router.patch("/:id/publish", authMiddleware, allowTeacherOrAdmin, togglePublish);

export default router;
