import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import UserProgress, { IUserProgress } from '../models/UserProgress';
import Lesson from '../models/Lesson';
import Level from '../models/Level';
import Badge from '../models/Badge';
import Topic from "../models/Topic";
/**
 * 🏗️ Khởi tạo progression cho user mới
 */
export async function initializeUserProgress(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    // Kiểm tra xem user đã có progress chưa
    const existingProgress = await UserProgress.findOne({ userId });
    if (existingProgress) {
      return res.json(existingProgress);
    }

    // Tạo progress mới
    const userProgress = await UserProgress.create({
      userId,
      currentLevel: 1,
      currentLesson: null,
      completedLessons: [],
      completedTopics: [], // 🔹 NEW
      totalScore: 0,
      streak: 0,
      badges: [],
      totalStudyTime: 0
    });

    // Unlock lesson đầu tiên của level 1
    const firstLesson = await Lesson.findOne({ level: 1, order: 1 });
    if (firstLesson) {
      firstLesson.isUnlocked = true;
      await firstLesson.save();
      userProgress.currentLesson = firstLesson._id.toString();
      await userProgress.save();
    }

    return res.status(201).json(userProgress);
  } catch (err) {
    console.error('initializeUserProgress error:', err);
    return res.status(500).json({ error: { message: 'Failed to initialize user progress' } });
  }
}

/**
 * 📊 Lấy thông tin progression của user
 */
export async function getUserProgression(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    const userProgress = await UserProgress.findOne({ userId })
      .populate('currentLesson', 'title level order')
      .populate('badges', 'name description icon')
      .lean() as any;

    if (!userProgress) {
      return res.status(404).json({ error: { message: 'User progress not found' } });
    }

    // Lấy thông tin level hiện tại
    const currentLevel = await Level.findOne({ number: userProgress.currentLevel }).lean();

    // Lấy danh sách lessons đã hoàn thành
    const completedLessons = await Lesson.find({
      _id: { $in: userProgress.completedLessons }
    }).select('title level order').lean();

    // Lấy lessons có thể unlock tiếp theo
    const nextLessons = await Lesson.find({
      level: userProgress.currentLevel,
      order: { $gt: userProgress.completedLessons.length }
    }).limit(3).select('title level order isUnlocked').lean();

    return res.json({
      ...userProgress,
      currentLevelInfo: currentLevel,
      completedLessons,
      nextLessons,
      progressPercentage: calculateProgressPercentage(userProgress)
    });
  } catch (err) {
    console.error('getUserProgression error:', err);
    return res.status(500).json({ error: { message: 'Failed to fetch user progression' } });
  }
}

/**
 * ✅ Đánh dấu hoàn thành Topic
 * POST /api/progressions/complete-topic
 * Body: { topicId: string }
 */
export async function completeTopic(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.sub;
    const { topicId } = req.body;

    if (!userId) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }
    if (!topicId) {
      return res.status(400).json({ error: { message: 'topicId required' } });
    }

    // Tìm progress của user
    let userProgress = await UserProgress.findOne({ userId });
    if (!userProgress) {
      // Nếu chưa có, khởi tạo
      userProgress = await UserProgress.create({
        userId,
        currentLevel: 1,
        completedLessons: [],
        completedTopics: [topicId],
        totalScore: 0,
        streak: 1,
        badges: [],
        totalStudyTime: 0,
      });
    } else {
      // Nếu topic chưa có trong danh sách thì thêm
      if (!userProgress.completedTopics.includes(topicId)) {
        userProgress.completedTopics.push(topicId);
      }

      // Cập nhật streak và ngày hoạt động
      const today = new Date().toDateString();
      const lastActive = new Date(userProgress.lastActiveDate).toDateString();

      if (today !== lastActive) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        if (lastActive !== yesterdayStr) userProgress.streak = 1;
        else userProgress.streak += 1;

        userProgress.lastActiveDate = new Date();
      }

      await userProgress.save();
      await checkStreakBadges(userProgress);
    }

    // Gửi thông báo khi hoàn thành topic
    try {
      const topic = await Topic.findById(topicId);
      if (topic) {
        const io = req.app.get("io");
        if (io) {
          io.to(userId.toString()).emit("notification.send", {
            title: "🎉 Hoàn thành chủ đề!",
            body: `Chúc mừng! Bạn đã hoàn thành: ${topic.title}`,
            sentAt: new Date(),
          });
        }

        // Lưu vào DB
        const Notification = require('../models/Notification').default;
        await Notification.create({
          userId,
          type: 'progress',
          title: "🎉 Hoàn thành chủ đề!",
          message: `Chúc mừng! Bạn đã hoàn thành: ${topic.title}`,
        });
      }
    } catch (notifError) {
      console.error('Notification error:', notifError);
      // Don't fail the request if notification fails
    }

    return res.status(200).json({
      message: 'Topic completed successfully',
      completedTopics: userProgress.completedTopics,
      streak: userProgress.streak,
    });
  } catch (err) {
    console.error('completeTopic error:', err);
    return res.status(500).json({ error: { message: 'Failed to complete topic' } });
  }
}

/**
 * 🏆 Lấy leaderboard với thông tin chi tiết
 */
export async function getLeaderboard(req: Request, res: Response) {
  try {
    const { limit = 10, level } = req.query;
    const filter: any = {};
    if (level) filter.currentLevel = Number(level);

    const leaderboard = await UserProgress.find(filter)
      .populate('userId', 'nickname email')
      .populate('badges', 'name icon')
      .sort({ totalScore: -1, streak: -1 })
      .limit(Number(limit))
      .lean();

    const leaderboardWithRank = leaderboard.map((user, index) => ({
      ...user,
      rank: index + 1
    }));

    return res.json(leaderboardWithRank);
  } catch (err) {
    console.error('getLeaderboard error:', err);
    return res.status(500).json({ error: { message: 'Failed to fetch leaderboard' } });
  }
}

/**
 * 🎯 Cập nhật streak của user
 */
export async function updateUserStreak(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    const userProgress = await UserProgress.findOne({ userId });
    if (!userProgress) {
      return res.status(404).json({ error: { message: 'User progress not found' } });
    }

    const today = new Date().toDateString();
    const lastActive = new Date(userProgress.lastActiveDate).toDateString();

    if (today !== lastActive) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toDateString();

      if (lastActive !== yesterdayString) userProgress.streak = 1;
      else userProgress.streak += 1;

      userProgress.lastActiveDate = new Date();
      await userProgress.save();
      await checkStreakBadges(userProgress);
    }

    return res.json({
      streak: userProgress.streak,
      lastActiveDate: userProgress.lastActiveDate
    });
  } catch (err) {
    console.error('updateUserStreak error:', err);
    return res.status(500).json({ error: { message: 'Failed to update user streak' } });
  }
}

/**
 * 🏅 Kiểm tra và cấp badge dựa trên streak
 */
async function checkStreakBadges(userProgress: any) {
  try {
    const streakBadges = [
      { streak: 7, badgeName: 'Week Warrior', title: '🏆 Nhận huy hiệu mới!' },
      { streak: 30, badgeName: 'Monthly Master', title: '🏆 Nhận huy hiệu đặc biệt!' },
      { streak: 100, badgeName: 'Century Scholar', title: '🏆 Nhận huy hiệu huyền thoại!' }
    ];

    const Notification = require('../models/Notification').default;
    
    for (const streakBadge of streakBadges) {
      if (userProgress.streak >= streakBadge.streak) {
        const badge = await Badge.findOne({ name: streakBadge.badgeName });
        if (badge && !userProgress.badges.includes(badge._id)) {
          userProgress.badges.push(badge._id);
          
          // Gửi thông báo nhận badge
          await Notification.create({
            userId: userProgress.userId,
            type: 'badge',
            title: streakBadge.title,
            message: `Bạn đã nhận huy hiệu ${badge.name} với chuỗi ${streakBadge.streak} ngày học!`,
          });
        }
      }
    }

    await userProgress.save();
  } catch (err) {
    console.error('checkStreakBadges error:', err);
  }
}

/**
 * 📈 Tính phần trăm hoàn thành
 */
function calculateProgressPercentage(userProgress: any): number {
  const completedCount = userProgress.completedLessons.length;
  const totalLessonsInLevel = 10;
  return Math.min((completedCount / totalLessonsInLevel) * 100, 100);
}

/**
 * 🎮 Lấy thông tin gamification
 */
export async function getGamificationInfo(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    const userProgress = await UserProgress.findOne({ userId })
      .populate('badges', 'name description icon')
      .lean() as any;

    if (!userProgress) {
      return res.status(404).json({ error: { message: 'User progress not found' } });
    }

    const currentLevel = await Level.findOne({ number: userProgress.currentLevel }).lean();

    const stats = {
      totalLessonsCompleted: userProgress.completedLessons.length,
      totalTopicsCompleted: userProgress.completedTopics?.length || 0, // 🔹 NEW
      currentStreak: userProgress.streak,
      totalScore: userProgress.totalScore,
      totalStudyTime: userProgress.totalStudyTime,
      badgesEarned: userProgress.badges.length,
      currentLevel: userProgress.currentLevel,
      levelInfo: currentLevel
    };

    return res.json(stats);
  } catch (err) {
    console.error('getGamificationInfo error:', err);
    return res.status(500).json({ error: { message: 'Failed to fetch gamification info' } });
  }
}

/**
 * 🔓 Unlock lesson tiếp theo (dành cho admin/teacher)
 */
export async function unlockNextLesson(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.sub;
    const { lessonId } = req.body;

    if (!userId) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ error: { message: 'Lesson not found' } });
    }

    lesson.isUnlocked = true;
    await lesson.save();

    return res.json({
      message: 'Lesson unlocked successfully',
      lesson: {
        id: lesson._id,
        title: lesson.title,
        level: lesson.level,
        order: lesson.order
      }
    });
  } catch (err) {
    console.error('unlockNextLesson error:', err);
    return res.status(500).json({ error: { message: 'Failed to unlock lesson' } });
  }
}

/**
 * ✅ Complete Lesson
 * POST /api/progressions/complete-lesson
 * Body: { lessonId: string, score: number }
 */
export async function completeLesson(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.sub;
    const { lessonId, score = 0 } = req.body;

    if (!userId) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }
    if (!lessonId) {
      return res.status(400).json({ error: { message: 'lessonId required' } });
    }

    // Find or create user progress
    let userProgress = await UserProgress.findOne({ userId });
    if (!userProgress) {
      userProgress = await UserProgress.create({
        userId,
        currentLevel: 1,
        completedLessons: [lessonId],
        completedTopics: [],
        totalScore: score,
        streak: 1,
        badges: [],
        totalStudyTime: 0,
        lastActiveDate: new Date(),
      });
    } else {
      // Add lesson to completed if not already there
      if (!userProgress.completedLessons.includes(lessonId)) {
        userProgress.completedLessons.push(lessonId);
      }

      // Update score
      userProgress.totalScore += score;

      // Update streak
      const today = new Date().toDateString();
      const lastActive = new Date(userProgress.lastActiveDate).toDateString();

      if (today !== lastActive) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        if (lastActive !== yesterdayStr) {
          userProgress.streak = 1;
        } else {
          userProgress.streak += 1;
        }

        userProgress.lastActiveDate = new Date();
      }

      await userProgress.save();
      await checkStreakBadges(userProgress);
    }

    // Send notification
    try {
      const lesson = await Lesson.findById(lessonId);
      if (lesson) {
        const Notification = require('../models/Notification').default;
        await Notification.create({
          userId,
          type: 'progress',
          title: '🎉 Hoàn thành bài học!',
          message: `Chúc mừng! Bạn đã hoàn thành: ${lesson.title}`,
        });
      }
    } catch (notifError) {
      console.error('Notification error:', notifError);
    }

    return res.status(200).json({
      message: 'Lesson completed successfully',
      completedLessons: userProgress.completedLessons,
      totalScore: userProgress.totalScore,
      streak: userProgress.streak,
    });
  } catch (err) {
    console.error('completeLesson error:', err);
    return res.status(500).json({ error: { message: 'Failed to complete lesson' } });
  }
}

/**
 * 🧠 Lấy trạng thái hoàn thành của các Topic trong 1 Lesson
 * GET /api/progressions/topic-status/:lessonId
 */
export async function getTopicStatusByLesson(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.sub;
    const { lessonId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: { message: "Unauthorized" } });
    }
    if (!lessonId) {
      return res.status(400).json({ error: { message: "lessonId required" } });
    }

    // Lấy tiến độ học của user
const userProgress = (await UserProgress.findOne({ userId }).lean()) as unknown as IUserProgress;


  if (!userProgress) {
    return res.status(404).json({ error: { message: "User progress not found" } });
  }


    // Lấy toàn bộ Topic của bài học này
    const topics = await Topic.find({ lessonId }).select("_id title description order").sort({ order: 1 }).lean();

    // Mapping trạng thái
    const result = topics.map((t: any) => ({
      _id: t._id,
      title: t.title,
      description: t.description,
      order: t.order,
      completed: userProgress.completedTopics?.includes(t._id.toString()) || false
    }));

    // Tính phần trăm hoàn thành
    const completedCount = result.filter(r => r.completed).length;
    const percent = topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

    return res.json({
      lessonId,
      totalTopics: topics.length,
      completedCount,
      progressPercent: percent,
      topics: result
    });
  } catch (err) {
    console.error("getTopicStatusByLesson error:", err);
    return res.status(500).json({ error: { message: "Failed to fetch topic status" } });
  }
}