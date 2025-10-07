import { Router } from 'express';
import {
  getAllLessons,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
  getVocabForLesson,
} from '../controllers/lessonsController';

const router = Router();

router.get('/', getAllLessons);
router.get('/:id', getLessonById);
router.post('/', createLesson);
router.put('/:id', updateLesson);
router.delete('/:id', deleteLesson);

// lesson vocab list
router.get('/:id/vocab', getVocabForLesson);

export default router;