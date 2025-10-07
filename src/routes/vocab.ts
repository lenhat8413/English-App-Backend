import { Router } from 'express';
import { getVocab, createVocab, updateVocab, deleteVocab } from '../controllers/vocabController';

const router = Router();

router.get('/', getVocab);
router.post('/', createVocab);
router.put('/:id', updateVocab);
router.delete('/:id', deleteVocab);

export default router;