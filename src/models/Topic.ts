import mongoose, { Schema, Document } from "mongoose";

export interface ITopic extends Document {
  lessonId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  order?: number;
  isPublished?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const TopicSchema = new Schema<ITopic>(
  {
    lessonId: { type: Schema.Types.ObjectId, ref: "Lesson", required: true },
    title: { type: String, required: true },
    description: { type: String },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Topic || mongoose.model<ITopic>("Topic", TopicSchema);
