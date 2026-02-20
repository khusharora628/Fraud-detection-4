const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    text: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    authorName: { type: String },
    createdAt: { type: Date, default: Date.now }
});

const profileSchema = new mongoose.Schema({
    // Profile info
    username: { type: String, required: true, trim: true },
    bio: { type: String, default: '' },
    followers: { type: Number, default: 0 },
    following: { type: Number, default: 0 },
    accountAgeDays: { type: Number, default: 1 },
    totalPosts: { type: Number, default: 0 },
    profilePicture: { type: String, default: '' },
    isDefaultPicture: { type: Boolean, default: false },
    avgLikes: { type: Number, default: 0 },
    avgComments: { type: Number, default: 0 },
    website: { type: String, default: '' },
    location: { type: String, default: '' },
    avgPostsPerWeek: { type: Number, default: 0 },
    platform: { type: String, default: 'unknown' },

    // Risk analysis results
    riskScore: { type: Number, default: 0 },
    riskLevel: { type: String, enum: ['low', 'medium', 'high', 'unscanned'], default: 'unscanned' },
    confidence: { type: Number, default: 0 },
    flaggedReasons: [{ type: String }],
    factorBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
    aiSummary: { type: String, default: '' },

    // Management
    status: { type: String, enum: ['active', 'flagged', 'whitelisted', 'banned'], default: 'active' },
    notes: [noteSchema],
    scannedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    scannedByName: { type: String, default: '' },
    scannedAt: { type: Date },
    lastScanned: { type: Date }
}, { timestamps: true });

profileSchema.index({ username: 1 });
profileSchema.index({ riskLevel: 1 });
profileSchema.index({ status: 1 });
profileSchema.index({ riskScore: -1 });
profileSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Profile', profileSchema);
