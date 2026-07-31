import { Request, Response } from 'express';
import passport from '../config/passport';
import { generateToken } from '../utils/jwt';
import { env } from '../config/env';

export const googleAuth = passport.authenticate('google', {
  scope: ['profile', 'email'],
  session: false,
});

export const googleCallback = [
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${env.FRONTEND_URL}/login?error=auth_failed`,
  }),
  (req: Request, res: Response) => {
    const user = req.user as any;
    const token = generateToken({ userId: user.id, email: user.email });
    res.redirect(`${env.FRONTEND_URL}/auth/callback?token=${token}`);
  },
];

export const getMe = async (req: Request, res: Response): Promise<void> => {
  const user = (req as any).user;
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  });
};
