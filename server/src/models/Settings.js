const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    key: { type: String, unique: true, default: 'global' },
    riskThresholds: {
        low: { type: Number, default: 40 },
        high: { type: Number, default: 70 }
    },
    alertPreferences: {
        emailNotifications: { type: Boolean, default: true },
        highRiskAlerts: { type: Boolean, default: true },
        bulkScanAlerts: { type: Boolean, default: true },
        dailyDigest: { type: Boolean, default: false }
    },
    autoFlagHighRisk: { type: Boolean, default: true },
    retentionDays: { type: Number, default: 90 }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
