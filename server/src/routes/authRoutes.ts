import { Router } from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import type { IUser } from '../models/User.js';

const router = Router();

// 1. Initiate Google Login
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

// 2. Google Callback
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.CLIENT_URL}/login` }),
  (req, res) => {
    const user = req.user as IUser;
    
    // Generate JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET as string, {
      expiresIn: '30d',
    });

    // Redirect to frontend with token (Frontend will extract this and store in localStorage/Zustand)
    res.redirect(`${process.env.CLIENT_URL}/auth-success?token=${token}`);
  }
);

export default router;
