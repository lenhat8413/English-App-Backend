import { Request, Response } from 'express';
import Vocab from '../models/Vocab';

export async function getVocab(req: Request, res: Response) {
  try {
    const { lesson, q, page = '1', limit = '50' } = req.query as any;
    const filter: any = {};
    if (lesson) filter.lesson = lesson;
    if (q) filter.word = { $regex: q, $options: 'i' };
    const items = await Vocab.find(filter)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .lean();
    return res.json(items);
  } catch (err) {
    console.error('getVocab error', err);
    return res.status(500).json({ error: { message: 'Failed to fetch vocab' } });
  }
}

export async function createVocab(req: Request, res: Response) {
  try {
    const { word, meaning, example, lesson, level } = req.body;
    if (!word || !meaning) return res.status(400).json({ error: { message: 'word & meaning required' } });
    const v = await Vocab.create({ word, meaning, example, lesson, level });
    return res.status(201).json(v);
  } catch (err) {
    console.error('createVocab error', err);
    return res.status(500).json({ error: { message: 'Failed to create vocab' } });
  }
}

export async function updateVocab(req: Request, res: Response) {
  try {
    const updated = await Vocab.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: { message: 'Vocab not found' } });
    return res.json(updated);
  } catch (err) {
    console.error('updateVocab error', err);
    return res.status(500).json({ error: { message: 'Failed to update vocab' } });
  }
}

export async function deleteVocab(req: Request, res: Response) {
  try {
    await Vocab.findByIdAndDelete(req.params.id);
    return res.status(204).send();
  } catch (err) {
    console.error('deleteVocab error', err);
    return res.status(500).json({ error: { message: 'Failed to delete vocab' } });
  }
}