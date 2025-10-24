import { Request, Response } from "express";
import User from "../models/User";
import Lesson from "../models/Lesson";
import Quiz from "../models/Quiz";
import Video from "../models/Video";
import Rank from "../models/Rank";
import Badge from "../models/Badge";
import { AuthRequest } from "../middleware/auth";

/**
 * 👑 Admin xem báo cáo toàn hệ thống
 * - Tổng số học viên, giảng viên, bài học, điểm trung bình
 */
export const getAdminReport = async (_req: Request, res: Response) => {
  try {
    const studentCount = await User.countDocuments({ role: "STUDENT" });
    const teacherCount = await User.countDocuments({ role: "TEACHER" });
    const lessonCount = await Lesson.countDocuments();
    const quizCount = await Quiz.countDocuments();
    const videoCount = await Video.countDocuments();

    const avgPoints =
      (await Rank.aggregate([{ $group: { _id: null, avg: { $avg: "$points" } } }]))[0]?.avg || 0;

    res.json({
      studentCount,
      teacherCount,
      lessonCount,
      quizCount,
      videoCount,
      avgPoints: Math.round(avgPoints),
      lessons: lessonCount,
      quizzes: quizCount,
      videos: videoCount,
      recentActivity: []
    });
  } catch (err) {
    console.error("getAdminReport error:", err);
    res.status(500).json({ message: "Server error", error: err });
  }
};

/**
 * 👩‍🏫 Teacher xem danh sách tất cả học viên với progress
 * GET /api/reports/students
 */
export const getAllStudentsWithProgress = async (req: AuthRequest, res: Response) => {
  try {
    const teacherId = req.user?.sub;
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    // Get all students
    const students = await User.find({ role: "STUDENT" })
      .select('email nickname createdAt')
      .lean();

    // Get progress for each student
    const UserProgress = require('../models/UserProgress').default;
    
    const studentsWithProgress = await Promise.all(
      students.map(async (student: any) => {
        const progress = await UserProgress.findOne({ userId: student._id }).lean();
        
        return {
          _id: student._id,
          email: student.email,
          nickname: student.nickname || 'Student',
          role: 'STUDENT',
          createdAt: student.createdAt,
          progress: {
            points: progress?.totalScore || 0,
            level: progress?.currentLevel || 1,
            completedLessons: progress?.completedLessons?.length || 0,
            completedTopics: progress?.completedTopics?.length || 0,
            streak: progress?.streak || 0
          }
        };
      })
    );

    res.json(studentsWithProgress);
  } catch (err) {
    console.error("getAllStudentsWithProgress error:", err);
    res.status(500).json({ message: "Server error", error: err });
  }
};

/**
 * 👩‍🏫 Teacher Dashboard - Get student count only
 * GET /api/reports/teacher/students
 */
export const getTeacherStudentsCount = async (req: AuthRequest, res: Response) => {
  try {
    const teacherId = req.user?.sub;
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    const count = await User.countDocuments({ role: "STUDENT" });
    res.json({ count });
  } catch (err) {
    console.error("getTeacherStudentsCount error:", err);
    res.status(500).json({ message: "Server error", error: err });
  }
};

/**
 * 👩‍🏫 Teacher Dashboard - Get recent student progress
 * GET /api/reports/teacher/progress
 */
export const getRecentStudentProgress = async (req: AuthRequest, res: Response) => {
  try {
    const teacherId = req.user?.sub;
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    // Get recent activities from Activity model
    const Activity = require('../models/Activity').default;
    
    const recentActivities = await Activity.find()
      .sort({ timestamp: -1 })
      .limit(10)
      .populate('userId', 'nickname email')
      .lean();

    const recent = recentActivities.map((activity: any) => ({
      studentName: activity.userId?.nickname || activity.userId?.email || 'Unknown',
      activity: activity.description || activity.type,
      timestamp: new Date(activity.timestamp).toLocaleString('vi-VN'),
      points: activity.points || 0
    }));

    res.json({ recent });
  } catch (err) {
    console.error("getRecentStudentProgress error:", err);
    // Return empty array if Activity model doesn't exist yet
    res.json({ recent: [] });
  }
};

/**
 * 👩‍🏫 Teacher xem báo cáo lớp học / học viên của mình
 * - Tổng bài học do mình tạo, số học viên, thứ tự bài học trung bình
 */
export const getTeacherReport = async (req: AuthRequest, res: Response) => {
  try {
    const teacherId = req.user?.sub;
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    // Giả sử mỗi Lesson có trường createdBy = id của giáo viên tạo
    const lessons = await Lesson.find({ createdBy: teacherId }).lean();

    const totalLessons = lessons.length;
    const studentCount = await User.countDocuments({ role: "STUDENT" });
    const avgLessonOrder =
      lessons.reduce((sum, l) => sum + (l.order || 0), 0) / (lessons.length || 1);

    res.json({
      teacherId,
      totalLessons,
      studentCount,
      avgLessonOrder: Math.round(avgLessonOrder),
    });
  } catch (err) {
    console.error("getTeacherReport error:", err);
    res.status(500).json({ message: "Server error", error: err });
  }
};

/**
 * 👩‍🏫 Teacher xem tiến trình cụ thể của một học viên
 * - Thông tin học viên, điểm, tầng (level), huy hiệu đạt được
 * Route: GET /api/reports/student/:id
 */
export const getStudentProgress = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select("email nickname role");
    if (!user) return res.status(404).json({ message: "Student not found" });

    const rank = await Rank.findOne({ userId: id }).lean();
    const badges = await Badge.find({ users: id }).select("name");

    res.json({
      user,
      progress: rank || { points: 0, level: 1, completedLessons: 0 },
      badges,
    });
  } catch (err) {
    console.error("getStudentProgress error:", err);
    res.status(500).json({ message: "Server error", error: err });
  }
};

/**
 * 👨‍🎓 Student xem tiến trình của chính mình
 * - Không cần truyền ID, lấy từ token JWT
 * Route: GET /api/reports/me
 */
export const getStudentProgressSelf = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.sub;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const user = await User.findById(userId).select("email nickname role");
    const rank = await Rank.findOne({ userId });
    const badges = await Badge.find({ users: userId }).select("name");

    res.json({
      user,
      progress: rank || { points: 0, level: 1, completedLessons: 0 },
      badges,
    });
  } catch (err) {
    console.error("getStudentProgressSelf error:", err);
    res.status(500).json({ message: "Server error", error: err });
  }
};