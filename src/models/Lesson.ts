import mongoose, { Schema, Document } from 'mongoose';

export interface ILesson extends Document {
  title: string;
  description?: string;
  order?: number;
  level?: string;
  createdAt?: Date;
}

const LessonSchema = new Schema<ILesson>({
  title: { type: String, required: true, index: true },
  description: { type: String },
  order: { type: Number, default: 0 },
  level: { type: String, default: 'A1' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Lesson || mongoose.model<ILesson>('Lesson', LessonSchema);