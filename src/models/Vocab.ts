import mongoose, { Schema, Document } from 'mongoose';

export interface IVocab extends Document {
  word: string;
  meaning: string;
  example?: string;
  lesson?: mongoose.Types.ObjectId;
  level?: string;
  createdAt?: Date;
}

const VocabSchema = new Schema<IVocab>({
  word: { type: String, required: true, index: true },
  meaning: { type: String, required: true },
  example: { type: String },
  lesson: { type: Schema.Types.ObjectId, ref: 'Lesson' },
  level: { type: String, default: 'A1' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Vocab || mongoose.model<IVocab>('Vocab', VocabSchema);