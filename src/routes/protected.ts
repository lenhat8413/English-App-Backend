import { Router } from 'express';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { updateMyProfile } from '../controllers/userController';
import User from '../models/User';

const router = Router();

router.get('/me', authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.sub;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const user: any = await User.findById(userId).select('-passwordHash').lean();
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({
      id: user._id,
      email: user.email,
      nickname: user.nickname,
      role: user.role,
      createdAt: user.createdAt,
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/me', authenticate, updateMyProfile);

router.get('/admin-only', authenticate, requireRole('ADMIN'), (_req, res) => {
  res.json({ secret: 'admin data' });
});

export default router;