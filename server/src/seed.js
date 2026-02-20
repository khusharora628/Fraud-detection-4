require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Profile = require('./models/Profile');
const Alert = require('./models/Alert');
const AuditLog = require('./models/AuditLog');
const Settings = require('./models/Settings');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fake-profile-detection';

const demoUsers = [
    { email: 'admin@fpd.com', password: 'admin123', name: 'Sarah Chen', role: 'admin' },
    { email: 'analyst@fpd.com', password: 'analyst123', name: 'James Miller', role: 'analyst' },
    { email: 'moderator@fpd.com', password: 'mod123', name: 'Alex Rivera', role: 'moderator' }
];

const demoProfiles = [
    {
        username: 'totally_real_person_2847',
        bio: 'DM for promo 🔥 Buy followers cheap! Get rich quick! Link in bio 💰',
        followers: 47,
        following: 7823,
        accountAgeDays: 5,
        totalPosts: 342,
        profilePicture: 'default',
        isDefaultPicture: true,
        avgLikes: 1,
        avgComments: 0,
        riskScore: 92,
        riskLevel: 'high',
        confidence: 95,
        status: 'flagged',
        flaggedReasons: [
            'New account with extremely high posting rate',
            'Extreme mass following with minimal followers',
            'No profile picture set',
            'Bio contains 4 suspicious keywords',
            'Username matches auto-generated pattern'
        ],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 95, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 100, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 80, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 80, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 100, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 100, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 40, weight: 0.14 }
        },
        aiSummary: '⚠️ @totally_real_person_2847 shows strong indicators of being a fake/spam account. Created 5 days ago with 342 posts, mass following 7,823 accounts with only 47 followers. Bio contains multiple spam keywords.',
        scannedByName: 'James Miller',
        scannedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        platform: 'instagram'
    },
    {
        username: 'crypto_king_fx_official',
        bio: 'Forex trader 📈 Guaranteed returns 💯 Invest now! DM me for passive income 🚀 Not financial advice',
        followers: 15200,
        following: 4200,
        accountAgeDays: 45,
        totalPosts: 89,
        profilePicture: 'https://example.com/stock-photo.jpg',
        isDefaultPicture: false,
        avgLikes: 23,
        avgComments: 5,
        riskScore: 78,
        riskLevel: 'high',
        confidence: 90,
        status: 'flagged',
        flaggedReasons: [
            'Bio contains 5 suspicious keywords',
            'Below average engagement rate for follower count',
            'Rapid follower growth for account age'
        ],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 40, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 20, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 20, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 30, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 100, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 0, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 60, weight: 0.14 }
        },
        aiSummary: '⚠️ @crypto_king_fx_official has a high-risk profile with significant spam indicators in bio text. The engagement rate is suspiciously low relative to follower count.',
        scannedByName: 'Sarah Chen',
        scannedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
        platform: 'twitter'
    },
    {
        username: 'jessica.williams.art',
        bio: 'Mixed media artist 🎨 | NYC | Commissions open | Gallery exhibitions 2024-2025',
        followers: 8400,
        following: 920,
        accountAgeDays: 1200,
        totalPosts: 445,
        profilePicture: 'https://example.com/jessica-real.jpg',
        isDefaultPicture: false,
        avgLikes: 256,
        avgComments: 34,
        website: 'https://jessicawilliamsart.com',
        location: 'New York, NY',
        riskScore: 8,
        riskLevel: 'low',
        confidence: 92,
        status: 'whitelisted',
        flaggedReasons: [],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 0, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 0, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 0, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 0, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 0, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 0, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 10, weight: 0.14 }
        },
        aiSummary: '✅ @jessica.williams.art appears to be a genuine account. Well-established with consistent activity, complete profile, and healthy engagement rates.',
        scannedByName: 'James Miller',
        scannedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        platform: 'instagram'
    },
    {
        username: 'mike_travels_world',
        bio: 'Travel blogger ✈️ | 42 countries | Fuji X-T5 📷',
        followers: 23100,
        following: 1350,
        accountAgeDays: 890,
        totalPosts: 678,
        profilePicture: 'https://example.com/mike-real.jpg',
        isDefaultPicture: false,
        avgLikes: 890,
        avgComments: 67,
        website: 'https://miketravels.blog',
        location: 'Portland, OR',
        riskScore: 5,
        riskLevel: 'low',
        confidence: 94,
        status: 'active',
        flaggedReasons: [],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 0, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 0, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 0, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 0, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 0, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 0, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 5, weight: 0.14 }
        },
        aiSummary: '✅ @mike_travels_world shows all indicators of an authentic, established account with organic growth patterns.',
        scannedByName: 'Alex Rivera',
        scannedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        platform: 'instagram'
    },
    {
        username: 'user928374651',
        bio: '',
        followers: 3,
        following: 2100,
        accountAgeDays: 12,
        totalPosts: 0,
        profilePicture: '',
        isDefaultPicture: true,
        avgLikes: 0,
        avgComments: 0,
        riskScore: 85,
        riskLevel: 'high',
        confidence: 88,
        status: 'flagged',
        flaggedReasons: [
            'Very low followers with mass following behavior',
            'Profile is mostly incomplete',
            'No profile picture set',
            'Bio is missing or very short',
            'Username matches auto-generated pattern',
            'Account has no posts despite being active'
        ],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 20, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 83, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 100, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 60, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 0, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 100, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 0, weight: 0.14 }
        },
        aiSummary: '⚠️ @user928374651 is a nearly empty account exhibiting bot-like behavior: auto-generated username, no posts, no bio, mass following pattern.',
        scannedByName: 'Sarah Chen',
        scannedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
        platform: 'twitter'
    },
    {
        username: 'sophia_beauty_tips',
        bio: 'Beauty & Skincare 💄 | Collabs DM me | Follow for follow! S4S! 🌟',
        followers: 2340,
        following: 3890,
        accountAgeDays: 90,
        totalPosts: 156,
        profilePicture: 'https://example.com/sophia-stock.jpg',
        isDefaultPicture: false,
        avgLikes: 12,
        avgComments: 2,
        riskScore: 56,
        riskLevel: 'medium',
        confidence: 82,
        status: 'active',
        flaggedReasons: [
            'Bio contains suspicious keywords: follow back, s4s',
            'Below average engagement rate for follower count',
            'Mass following pattern detected'
        ],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 15, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 40, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 10, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 20, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 72, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 0, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 60, weight: 0.14 }
        },
        aiSummary: '⚡ @sophia_beauty_tips has some suspicious patterns. Follow-for-follow behavior and low engagement relative to followers suggest possible inauthentic growth.',
        scannedByName: 'James Miller',
        scannedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
        platform: 'instagram'
    },
    {
        username: 'techreviewer_pro',
        bio: 'Tech reviews & unboxings | YouTube 100K+ | Business: tech@email.com',
        followers: 45600,
        following: 890,
        accountAgeDays: 1800,
        totalPosts: 1240,
        profilePicture: 'https://example.com/tech-real.jpg',
        isDefaultPicture: false,
        avgLikes: 1200,
        avgComments: 89,
        website: 'https://youtube.com/techreviewer',
        location: 'San Francisco, CA',
        riskScore: 3,
        riskLevel: 'low',
        confidence: 96,
        status: 'whitelisted',
        flaggedReasons: [],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 0, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 0, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 0, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 0, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 0, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 0, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 3, weight: 0.14 }
        },
        aiSummary: '✅ @techreviewer_pro is verified as an authentic, well-established content creator with excellent engagement metrics.',
        scannedByName: 'Alex Rivera',
        scannedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
        platform: 'youtube'
    },
    {
        username: 'marketing__guru',
        bio: 'Make money fast 💰 Binary options expert 📊 Guaranteed returns! Click link now ⬇️ CashApp: $guru',
        followers: 890,
        following: 6700,
        accountAgeDays: 20,
        totalPosts: 67,
        profilePicture: 'https://example.com/stock-guru.jpg',
        isDefaultPicture: false,
        avgLikes: 4,
        avgComments: 1,
        riskScore: 88,
        riskLevel: 'high',
        confidence: 93,
        status: 'banned',
        flaggedReasons: [
            'Bio contains 6 suspicious keywords',
            'Mass following pattern detected',
            'New account with high activity',
            'Very low engagement rate for follower count'
        ],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 45, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 67, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 20, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 35, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 100, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 0, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 60, weight: 0.14 }
        },
        aiSummary: '⚠️ @marketing__guru is a classic scam account. Bio is loaded with financial scam keywords, mass following behavior, and negligible engagement.',
        scannedByName: 'Sarah Chen',
        scannedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        platform: 'twitter'
    }
];

const demoAlerts = [
    {
        type: 'high_risk',
        severity: 'critical',
        title: 'High Risk Profile Detected',
        message: 'Profile @totally_real_person_2847 scored 92/100',
        profileUsername: 'totally_real_person_2847',
        riskScore: 92,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
    },
    {
        type: 'high_risk',
        severity: 'critical',
        title: 'High Risk Profile Detected',
        message: 'Profile @user928374651 scored 85/100',
        profileUsername: 'user928374651',
        riskScore: 85,
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000)
    },
    {
        type: 'high_risk',
        severity: 'high',
        title: 'High Risk Profile Detected',
        message: 'Profile @crypto_king_fx_official scored 78/100',
        profileUsername: 'crypto_king_fx_official',
        riskScore: 78,
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000)
    },
    {
        type: 'high_risk',
        severity: 'critical',
        title: 'High Risk Profile Banned',
        message: 'Profile @marketing__guru has been banned. Score: 88/100',
        profileUsername: 'marketing__guru',
        riskScore: 88,
        isRead: true,
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
    },
    {
        type: 'bulk_scan',
        severity: 'high',
        title: 'Bulk Scan Completed',
        message: '8 profiles scanned. 3 high-risk profiles found.',
        riskScore: 52,
        isRead: true,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    }
];

async function seed() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Profile.deleteMany({});
        await Alert.deleteMany({});
        await AuditLog.deleteMany({});
        await Settings.deleteMany({});

        // Seed users
        const users = await User.create(demoUsers);
        console.log(`✅ Created ${users.length} demo users`);

        // Seed profiles
        const profiles = await Profile.create(demoProfiles);
        console.log(`✅ Created ${profiles.length} demo profiles`);

        // Seed alerts (link to profile IDs)
        for (const alert of demoAlerts) {
            const profile = profiles.find(p => p.username === alert.profileUsername);
            if (profile) alert.profileId = profile._id;
        }
        await Alert.create(demoAlerts);
        console.log(`✅ Created ${demoAlerts.length} demo alerts`);

        // Seed settings
        await Settings.create({ key: 'global' });
        console.log('✅ Created default settings');

        // Seed audit logs
        await AuditLog.create([
            { action: 'USER_LOGIN', userName: 'Sarah Chen', userRole: 'admin', details: 'User logged in', createdAt: new Date(Date.now() - 60000) },
            { action: 'PROFILE_SCAN', userName: 'James Miller', userRole: 'analyst', details: 'Scanned profile @totally_real_person_2847 — Risk: 92/100 (high)' },
            { action: 'PROFILE_SCAN', userName: 'Sarah Chen', userRole: 'admin', details: 'Scanned profile @crypto_king_fx_official — Risk: 78/100 (high)' },
            { action: 'PROFILE_BANNED', userName: 'Sarah Chen', userRole: 'admin', details: 'Profile @marketing__guru status changed to banned' },
            { action: 'BULK_SCAN', userName: 'Alex Rivera', userRole: 'moderator', details: 'Bulk scanned 8 profiles. 3 high-risk detected.' }
        ]);
        console.log('✅ Created demo audit logs');

        console.log('\n🎉 Database seeded successfully!\n');
        console.log('Demo accounts:');
        console.log('  Admin:     admin@fpd.com / admin123');
        console.log('  Analyst:   analyst@fpd.com / analyst123');
        console.log('  Moderator: moderator@fpd.com / mod123');

        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seed();
