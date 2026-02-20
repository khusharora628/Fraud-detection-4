const express = require('express');
const Settings = require('../models/Settings');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/settings
router.get('/', auth(), async (req, res, next) => {
    try {
        let settings = await Settings.findOne({ key: 'global' });
        if (!settings) {
            settings = await Settings.create({ key: 'global' });
        }
        res.json({ success: true, data: settings });
    } catch (error) {
        next(error);
    }
});

// PUT /api/settings
router.put('/', auth(['admin']), async (req, res, next) => {
    try {
        const settings = await Settings.findOneAndUpdate(
            { key: 'global' },
            req.body,
            { new: true, upsert: true }
        );
        res.json({ success: true, data: settings });
    } catch (error) {
        next(error);
    }
});

// GET /api/settings/users — team management
router.get('/users', auth(['admin']), async (req, res, next) => {
    try {
        const users = await User.find().select('-password -mfaSecret -otpCode -refreshToken');
        res.json({ success: true, data: users });
    } catch (error) {
        next(error);
    }
});

// PUT /api/settings/users/:id/role — change role
router.put('/users/:id/role', auth(['admin']), async (req, res, next) => {
    try {
        const { role } = req.body;
        if (!['admin', 'analyst', 'moderator'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role' });
        }
        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, data: user.toJSON() });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
