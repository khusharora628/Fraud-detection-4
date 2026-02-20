const express = require('express');
const multer = require('multer');
const csvParser = require('csv-parser');
const { Readable } = require('stream');
const Profile = require('../models/Profile');
const Alert = require('../models/Alert');
const AuditLog = require('../models/AuditLog');
const auth = require('../middleware/auth');
const { analyzeProfile, analyzeBatch } = require('../services/mlClient');
const { broadcast } = require('../services/wsManager');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// GET /api/profiles - List all profiles
router.get('/', auth(), async (req, res, next) => {
    try {
        const { page = 1, limit = 20, search, riskLevel, status, sortBy = 'createdAt', order = 'desc' } = req.query;

        const filter = {};
        if (search) {
            filter.username = { $regex: search, $options: 'i' };
        }
        if (riskLevel && riskLevel !== 'all') {
            filter.riskLevel = riskLevel;
        }
        if (status && status !== 'all') {
            filter.status = status;
        }

        const sort = {};
        sort[sortBy] = order === 'asc' ? 1 : -1;

        const total = await Profile.countDocuments(filter);
        const profiles = await Profile.find(filter)
            .sort(sort)
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .select('-factorBreakdown -aiSummary');

        res.json({
            success: true,
            data: {
                profiles,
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

// GET /api/profiles/:id - Get single profile
router.get('/:id', auth(), async (req, res, next) => {
    try {
        const profile = await Profile.findById(req.params.id);
        if (!profile) {
            return res.status(404).json({ success: false, message: 'Profile not found' });
        }
        res.json({ success: true, data: profile });
    } catch (error) {
        next(error);
    }
});

// POST /api/profiles/scan - Scan a single profile
router.post('/scan', auth(), async (req, res, next) => {
    try {
        const profileData = req.body;

        if (!profileData.username) {
            return res.status(400).json({ success: false, message: 'Username is required' });
        }

        // Run ML analysis
        const analysis = await analyzeProfile(profileData);

        // Create or update profile
        let profile = await Profile.findOne({ username: profileData.username });
        if (profile) {
            Object.assign(profile, profileData);
        } else {
            profile = new Profile(profileData);
        }

        profile.riskScore = analysis.risk_score;
        profile.riskLevel = analysis.risk_level;
        profile.confidence = analysis.confidence;
        profile.flaggedReasons = analysis.flagged_reasons;
        profile.factorBreakdown = analysis.factor_breakdown;
        profile.aiSummary = analysis.summary;
        profile.scannedBy = req.user.id;
        profile.scannedByName = req.user.name;
        profile.scannedAt = new Date();
        profile.lastScanned = new Date();

        if (analysis.risk_level === 'high') {
            profile.status = 'flagged';
        }

        await profile.save();

        // Create alert for high risk
        if (analysis.risk_level === 'high') {
            const alert = await Alert.create({
                type: 'high_risk',
                severity: 'critical',
                title: 'High Risk Profile Detected',
                message: `Profile @${profileData.username} scored ${analysis.risk_score}/100`,
                profileId: profile._id,
                profileUsername: profileData.username,
                riskScore: analysis.risk_score
            });

            broadcast({
                type: 'alert',
                data: alert
            });
        }

        // Broadcast activity
        broadcast({
            type: 'activity',
            data: {
                action: 'scan',
                profileId: profile._id,
                username: profileData.username,
                riskLevel: analysis.risk_level,
                riskScore: analysis.risk_score,
                analystName: req.user.name,
                timestamp: new Date()
            }
        });

        await AuditLog.create({
            action: 'PROFILE_SCAN',
            userId: req.user.id,
            userName: req.user.name,
            userRole: req.user.role,
            details: `Scanned profile @${profileData.username} — Risk: ${analysis.risk_score}/100 (${analysis.risk_level})`
        });

        res.status(201).json({ success: true, data: profile });
    } catch (error) {
        next(error);
    }
});

// POST /api/profiles/bulk-scan - Bulk scan from CSV
router.post('/bulk-scan', auth(), upload.single('file'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'CSV file is required' });
        }

        const profiles = [];
        const stream = Readable.from(req.file.buffer.toString());

        await new Promise((resolve, reject) => {
            stream
                .pipe(csvParser())
                .on('data', (row) => {
                    profiles.push({
                        username: row.username || row.Username || '',
                        bio: row.bio || row.Bio || '',
                        followers: parseInt(row.followers || row.Followers) || 0,
                        following: parseInt(row.following || row.Following) || 0,
                        accountAgeDays: parseInt(row.account_age_days || row.accountAgeDays) || 1,
                        totalPosts: parseInt(row.total_posts || row.totalPosts) || 0,
                        profilePicture: row.profile_picture || row.profilePicture || '',
                        isDefaultPicture: row.is_default_picture === 'true',
                        avgLikes: parseFloat(row.avg_likes || row.avgLikes) || 0,
                        avgComments: parseFloat(row.avg_comments || row.avgComments) || 0,
                        website: row.website || '',
                        location: row.location || ''
                    });
                })
                .on('end', resolve)
                .on('error', reject);
        });

        if (profiles.length === 0) {
            return res.status(400).json({ success: false, message: 'No valid profiles found in CSV' });
        }

        // Batch analysis
        const batchResults = await analyzeBatch(profiles);
        const savedProfiles = [];

        for (let i = 0; i < profiles.length; i++) {
            const profileData = profiles[i];
            const analysis = batchResults.results[i];

            let profile = await Profile.findOne({ username: profileData.username });
            if (profile) {
                Object.assign(profile, profileData);
            } else {
                profile = new Profile(profileData);
            }

            profile.riskScore = analysis.risk_score;
            profile.riskLevel = analysis.risk_level;
            profile.confidence = analysis.confidence;
            profile.flaggedReasons = analysis.flagged_reasons;
            profile.factorBreakdown = analysis.factor_breakdown || {};
            profile.aiSummary = analysis.summary || '';
            profile.scannedBy = req.user.id;
            profile.scannedByName = req.user.name;
            profile.scannedAt = new Date();
            profile.lastScanned = new Date();

            if (analysis.risk_level === 'high') {
                profile.status = 'flagged';
            }

            await profile.save();
            savedProfiles.push(profile);
        }

        // Create bulk alert
        const highRiskCount = batchResults.summary.high_risk;
        if (highRiskCount > 0) {
            const alert = await Alert.create({
                type: 'bulk_scan',
                severity: highRiskCount > 5 ? 'critical' : 'high',
                title: 'Bulk Scan Completed',
                message: `${profiles.length} profiles scanned. ${highRiskCount} high-risk profiles found.`,
                riskScore: batchResults.summary.avg_risk_score
            });

            broadcast({ type: 'alert', data: alert });
        }

        broadcast({
            type: 'activity',
            data: {
                action: 'bulk_scan',
                count: profiles.length,
                highRisk: highRiskCount,
                analystName: req.user.name,
                timestamp: new Date()
            }
        });

        await AuditLog.create({
            action: 'BULK_SCAN',
            userId: req.user.id,
            userName: req.user.name,
            userRole: req.user.role,
            details: `Bulk scanned ${profiles.length} profiles. ${highRiskCount} high-risk detected.`
        });

        res.status(201).json({
            success: true,
            data: {
                profiles: savedProfiles,
                summary: batchResults.summary
            }
        });
    } catch (error) {
        next(error);
    }
});

// PUT /api/profiles/:id/flag - Update profile status
router.put('/:id/flag', auth(['admin', 'moderator']), async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!['active', 'flagged', 'whitelisted', 'banned'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const profile = await Profile.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!profile) {
            return res.status(404).json({ success: false, message: 'Profile not found' });
        }

        broadcast({
            type: 'activity',
            data: {
                action: status,
                profileId: profile._id,
                username: profile.username,
                analystName: req.user.name,
                timestamp: new Date()
            }
        });

        await AuditLog.create({
            action: `PROFILE_${status.toUpperCase()}`,
            userId: req.user.id,
            userName: req.user.name,
            userRole: req.user.role,
            details: `Profile @${profile.username} status changed to ${status}`
        });

        res.json({ success: true, data: profile });
    } catch (error) {
        next(error);
    }
});

// PUT /api/profiles/:id/notes - Add note to profile
router.put('/:id/notes', auth(), async (req, res, next) => {
    try {
        const { text } = req.body;
        if (!text) {
            return res.status(400).json({ success: false, message: 'Note text is required' });
        }

        const profile = await Profile.findById(req.params.id);
        if (!profile) {
            return res.status(404).json({ success: false, message: 'Profile not found' });
        }

        profile.notes.push({
            text,
            author: req.user.id,
            authorName: req.user.name
        });

        await profile.save();
        res.json({ success: true, data: profile });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
