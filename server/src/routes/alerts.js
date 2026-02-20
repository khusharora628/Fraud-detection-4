const express = require('express');
const Alert = require('../models/Alert');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/alerts
router.get('/', auth(), async (req, res, next) => {
    try {
        const { page = 1, limit = 20, unreadOnly } = req.query;

        const filter = {};
        if (unreadOnly === 'true') filter.isRead = false;

        const total = await Alert.countDocuments(filter);
        const alerts = await Alert.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const unreadCount = await Alert.countDocuments({ isRead: false });

        res.json({
            success: true,
            data: {
                alerts,
                unreadCount,
                pagination: {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    pages: Math.ceil(total / limit)
                }
            }
        });
    } catch (error) {
        next(error);
    }
});

// PUT /api/alerts/:id/read
router.put('/:id/read', auth(), async (req, res, next) => {
    try {
        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { isRead: true, readBy: req.user.id },
            { new: true }
        );
        if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
        res.json({ success: true, data: alert });
    } catch (error) {
        next(error);
    }
});

// PUT /api/alerts/read-all
router.put('/read-all', auth(), async (req, res, next) => {
    try {
        await Alert.updateMany({ isRead: false }, { isRead: true, readBy: req.user.id });
        res.json({ success: true, message: 'All alerts marked as read' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
