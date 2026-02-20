const express = require('express');
const Profile = require('../models/Profile');
const Alert = require('../models/Alert');
const AuditLog = require('../models/AuditLog');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', auth(), async (req, res, next) => {
    try {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        // Overview cards
        const totalScanned = await Profile.countDocuments({ riskLevel: { $ne: 'unscanned' } });
        const flaggedToday = await Profile.countDocuments({
            status: 'flagged',
            updatedAt: { $gte: todayStart }
        });
        const highRiskCount = await Profile.countDocuments({ riskLevel: 'high' });
        const resolvedCases = await Profile.countDocuments({
            status: { $in: ['whitelisted', 'banned'] }
        });

        // Risk distribution
        const riskDistribution = await Profile.aggregate([
            { $match: { riskLevel: { $ne: 'unscanned' } } },
            { $group: { _id: '$riskLevel', count: { $sum: 1 } } }
        ]);

        // Detections over last 30 days
        const detectionsOverTime = await Profile.aggregate([
            { $match: { scannedAt: { $gte: thirtyDaysAgo } } },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$scannedAt' }
                    },
                    count: { $sum: 1 },
                    highRisk: {
                        $sum: { $cond: [{ $eq: ['$riskLevel', 'high'] }, 1, 0] }
                    }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Top flagged reasons
        const topReasons = await Profile.aggregate([
            { $match: { riskLevel: { $in: ['high', 'medium'] } } },
            { $unwind: '$flaggedReasons' },
            { $group: { _id: '$flaggedReasons', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // Recent alerts
        const recentAlerts = await Alert.find()
            .sort({ createdAt: -1 })
            .limit(10);

        // Recent activity
        const recentActivity = await AuditLog.find({
            action: { $in: ['PROFILE_SCAN', 'BULK_SCAN', 'PROFILE_FLAGGED', 'PROFILE_BANNED', 'PROFILE_WHITELISTED'] }
        })
            .sort({ createdAt: -1 })
            .limit(20);

        // Heatmap data (hour-of-day activity)
        const heatmapData = await Profile.aggregate([
            { $match: { scannedAt: { $exists: true } } },
            {
                $group: {
                    _id: {
                        hour: { $hour: '$scannedAt' },
                        dayOfWeek: { $dayOfWeek: '$scannedAt' }
                    },
                    count: { $sum: 1 },
                    avgRisk: { $avg: '$riskScore' }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                overview: {
                    totalScanned,
                    flaggedToday,
                    highRiskCount,
                    resolvedCases
                },
                riskDistribution: riskDistribution.map(r => ({
                    name: r._id,
                    value: r.count
                })),
                detectionsOverTime: detectionsOverTime.map(d => ({
                    date: d._id,
                    count: d.count,
                    highRisk: d.highRisk
                })),
                topReasons: topReasons.map(r => ({
                    reason: r._id,
                    count: r.count
                })),
                recentAlerts,
                recentActivity,
                heatmapData: heatmapData.map(h => ({
                    hour: h._id.hour,
                    dayOfWeek: h._id.dayOfWeek,
                    count: h.count,
                    avgRisk: Math.round(h.avgRisk)
                }))
            }
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
