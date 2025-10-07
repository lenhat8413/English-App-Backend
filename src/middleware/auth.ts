import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';

export type AuthRequest = Request & { user?: JwtPayload };

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: { message: 'Missing token' } });

  const parts = authHeader.split(' ').filter(Boolean);
  if (parts.length !== 2) return res.status(401).json({ error: { message: 'Invalid authorization header' } });

  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) return res.status(401).json({ error: { message: 'Invalid authorization scheme' } });
  if (!token) return res.status(401).json({ error: { message: 'Missing token' } });

  try {
    const payload = verifyToken(token);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ error: { message: 'Invalid or expired token' } });
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: { message: 'Unauthenticated' } });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: { message: 'Forbidden: insufficient role' } });
    }
    next();
  };
}
