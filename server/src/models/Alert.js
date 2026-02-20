const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    type: { type: String, enum: ['high_risk', 'bulk_scan', 'flagged', 'system'], default: 'high_risk' },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'high' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile' },
    profileUsername: { type: String },
    riskScore: { type: Number },
    isRead: { type: Boolean, default: false },
    readBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

alertSchema.index({ createdAt: -1 });
alertSchema.index({ isRead: 1 });

module.exports = mongoose.model('Alert', alertSchema);
