import mongoose, { Schema, Document } from 'mongoose';

export interface IUserProgress extends Document {
  userId: string;
  currentLevel: number;
  currentLesson: string;
  completedLessons: string[];
  completedTopics: string[]; // 🔹 NEW
  totalScore: number;
  streak: number;
  badges: string[];
  lastActiveDate: Date;
  totalStudyTime: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserProgressSchema = new Schema<IUserProgress>({
  userId: { type: String, required: true, unique: true, ref: 'User' },
  currentLevel: { type: Number, default: 1 },
  currentLesson: { type: String, ref: 'Lesson' },
  completedLessons: [{ type: String, ref: 'Lesson' }],
  completedTopics: [{ type: String, ref: 'Topic' }], // 🔹 NEW
  totalScore: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  badges: [{ type: String, ref: 'Badge' }],
  lastActiveDate: { type: Date, default: Date.now },
  totalStudyTime: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index for efficient queries
UserProgressSchema.index({ currentLevel: 1 });
UserProgressSchema.index({ totalScore: -1 });

UserProgressSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.models.UserProgress ||
  mongoose.model<IUserProgress>('UserProgress', UserProgressSchema);
