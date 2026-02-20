const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
    try {
        const { email, password, name, role } = req.body;

        if (!email || !password || !name) {
            return res.status(400).json({ success: false, message: 'Email, password, and name are required' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'Email already registered' });
        }

        const user = new User({ email, password, name, role: role || 'analyst' });
        await user.save();

        const token = generateToken(user);
        const refreshToken = generateRefreshToken(user);
        user.refreshToken = refreshToken;
        await user.save();

        await AuditLog.create({
            action: 'USER_REGISTER',
            userId: user._id,
            userName: user.name,
            userRole: user.role,
            details: `New user registered: ${user.email}`
        });

        res.status(201).json({
            success: true,
            data: { user: user.toJSON(), token, refreshToken }
        });
    } catch (error) {
        next(error);
    }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user || !user.isActive) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // MFA check
        if (user.mfaEnabled) {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            user.otpCode = otp;
            user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
            await user.save();

            return res.json({
                success: true,
                mfaRequired: true,
                message: 'OTP sent to your email',
                userId: user._id,
                otp: process.env.NODE_ENV === 'development' ? otp : undefined // Only in dev
            });
        }

        const token = generateToken(user);
        const refreshToken = generateRefreshToken(user);
        user.refreshToken = refreshToken;
        user.lastLogin = new Date();
        await user.save();

        await AuditLog.create({
            action: 'USER_LOGIN',
            userId: user._id,
            userName: user.name,
            userRole: user.role,
            details: `User logged in`,
            ip: req.ip
        });

        res.json({
            success: true,
            data: { user: user.toJSON(), token, refreshToken }
        });
    } catch (error) {
        next(error);
    }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res, next) => {
    try {
        const { userId, otp } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (user.otpCode !== otp || new Date() > user.otpExpiry) {
            return res.status(401).json({ success: false, message: 'Invalid or expired OTP' });
        }

        user.otpCode = '';
        user.otpExpiry = null;
        const token = generateToken(user);
        const refreshToken = generateRefreshToken(user);
        user.refreshToken = refreshToken;
        user.lastLogin = new Date();
        await user.save();

        res.json({
            success: true,
            data: { user: user.toJSON(), token, refreshToken }
        });
    } catch (error) {
        next(error);
    }
});

// POST /api/auth/refresh-token
router.post('/refresh-token', async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(401).json({ success: false, message: 'Refresh token required' });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.id);
        if (!user || user.refreshToken !== refreshToken) {
            return res.status(401).json({ success: false, message: 'Invalid refresh token' });
        }

        const newToken = generateToken(user);
        const newRefreshToken = generateRefreshToken(user);
        user.refreshToken = newRefreshToken;
        await user.save();

        res.json({
            success: true,
            data: { token: newToken, refreshToken: newRefreshToken }
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/auth/me
router.get('/me', auth(), async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, data: user.toJSON() });
    } catch (error) {
        next(error);
    }
});

function generateToken(user) {
    return jwt.sign(
        { id: user._id, email: user.email, role: user.role, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
    );
}

function generateRefreshToken(user) {
    return jwt.sign(
        { id: user._id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
    );
}

module.exports = router;
