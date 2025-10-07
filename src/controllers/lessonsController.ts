import { Request, Response } from 'express';
import Lesson from '../models/Lesson';
import Vocab from '../models/Vocab';
import axios from 'axios';

/**
 * 🧠 Lấy tất cả bài học
 */
export async function getAllLessons(_req: Request, res: Response) {
  try {
    const lessons = await Lesson.find().sort({ order: 1 }).lean();
    return res.json(lessons);
  } catch (err) {
    console.error('getAllLessons error', err);
    return res.status(500).json({ error: { message: 'Failed to fetch lessons' } });
  }
}

/**
 * 🧠 Lấy chi tiết 1 bài học theo ID
 */
export async function getLessonById(req: Request, res: Response) {
  try {
    const lesson = await Lesson.findById(req.params.id).lean();
    if (!lesson) return res.status(404).json({ error: { message: 'Lesson not found' } });

    // lấy danh sách từ vựng thuộc bài học
    const vocabList = await Vocab.find({ lesson: req.params.id }).lean();

    return res.json({ ...lesson, vocab: vocabList });
  } catch (err) {
    console.error('getLessonById error', err);
    return res.status(500).json({ error: { message: 'Failed to fetch lesson' } });
  }
}

/**
 * 🧠 Tạo bài học mới (có thể tự động thêm vocab từ Free Dictionary API)
 */
export async function createLesson(req: Request, res: Response) {
  try {
    const { title, description, order, level, words } = req.body;

    if (!title) return res.status(400).json({ error: { message: 'title is required' } });

    // tạo bài học
    const lesson = await Lesson.create({ title, description, order, level });

    // nếu có mảng words (từ vựng), thì tự động gọi Free Dictionary API để lấy nghĩa
    if (Array.isArray(words) && words.length > 0) {
      for (const word of words) {
        try {
          const apiUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`;
          const resp = await axios.get(apiUrl);
          const data = resp.data[0];
          const meaning = data.meanings?.[0]?.definitions?.[0]?.definition ?? 'No definition';
          const example = data.meanings?.[0]?.definitions?.[0]?.example ?? '';
          const audio =
            data.phonetics?.find((p: any) => p.audio)?.audio ?? '';

          await Vocab.create({
            lesson: lesson._id,
            word,
            meaning,
            example,
            audioUrl: audio,
          });
        } catch (apiErr) {
          console.warn(`⚠️ Không tìm thấy từ "${word}" trong dictionaryapi.dev`);
        }
      }
    }

    const fullLesson = await Lesson.findById(lesson._id).lean();
    return res.status(201).json(fullLesson);
  } catch (err) {
    console.error('createLesson error', err);
    return res.status(500).json({ error: { message: 'Failed to create lesson' } });
  }
}

/**
 * 🧠 Cập nhật bài học
 */
export async function updateLesson(req: Request, res: Response) {
  try {
    const updated = await Lesson.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: { message: 'Lesson not found' } });
    return res.json(updated);
  } catch (err) {
    console.error('updateLesson error', err);
    return res.status(500).json({ error: { message: 'Failed to update lesson' } });
  }
}

/**
 * 🧠 Xóa bài học (và từ vựng kèm theo)
 */
export async function deleteLesson(req: Request, res: Response) {
  try {
    await Vocab.deleteMany({ lesson: req.params.id });
    await Lesson.findByIdAndDelete(req.params.id);
    return res.status(204).send();
  } catch (err) {
    console.error('deleteLesson error', err);
    return res.status(500).json({ error: { message: 'Failed to delete lesson' } });
  }
}

/**
 * 🧠 Lấy từ vựng theo ID bài học
 */
export async function getVocabForLesson(req: Request, res: Response) {
  try {
    const items = await Vocab.find({ lesson: req.params.id }).lean();
    return res.json(items);
  } catch (err) {
    console.error('getVocabForLesson error', err);
    return res.status(500).json({ error: { message: 'Failed to fetch vocab' } });
  }
}
