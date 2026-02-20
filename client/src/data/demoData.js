// Demo data used when backend is unavailable (demo/honeypot mode)
export const demoProfiles = [
    {
        _id: 'd1',
        username: 'totally_real_person_2847',
        bio: 'DM for promo 🔥 Buy followers cheap! Get rich quick! Link in bio 💰',
        followers: 47, following: 7823, accountAgeDays: 5, totalPosts: 342,
        profilePicture: '', isDefaultPicture: true, avgLikes: 1, avgComments: 0,
        riskScore: 92, riskLevel: 'high', confidence: 95, status: 'flagged',
        platform: 'instagram', scannedByName: 'James Miller',
        scannedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
        createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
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
        notes: [{ text: 'Obvious spam bot', authorName: 'Sarah Chen', createdAt: new Date().toISOString() }]
    },
    {
        _id: 'd2',
        username: 'crypto_king_fx_official',
        bio: 'Forex trader 📈 Guaranteed returns 💯 Invest now! DM me for passive income 🚀',
        followers: 15200, following: 4200, accountAgeDays: 45, totalPosts: 89,
        profilePicture: 'https://example.com/stock.jpg', isDefaultPicture: false,
        avgLikes: 23, avgComments: 5,
        riskScore: 78, riskLevel: 'high', confidence: 90, status: 'flagged',
        platform: 'twitter', scannedByName: 'Sarah Chen',
        scannedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
        createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
        flaggedReasons: ['Bio contains 5 suspicious keywords', 'Below average engagement rate', 'Rapid follower growth'],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 40, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 20, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 20, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 30, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 100, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 0, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 60, weight: 0.14 }
        },
        aiSummary: '⚠️ @crypto_king_fx_official has a high-risk profile with spam bio indicators and low engagement.',
        notes: []
    },
    {
        _id: 'd3',
        username: 'jessica.williams.art',
        bio: 'Mixed media artist 🎨 | NYC | Commissions open | Gallery exhibitions 2024-2025',
        followers: 8400, following: 920, accountAgeDays: 1200, totalPosts: 445,
        profilePicture: 'https://example.com/jessica.jpg', isDefaultPicture: false,
        avgLikes: 256, avgComments: 34, website: 'https://jessicawilliamsart.com',
        location: 'New York, NY',
        riskScore: 8, riskLevel: 'low', confidence: 92, status: 'whitelisted',
        platform: 'instagram', scannedByName: 'James Miller',
        scannedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
        createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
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
        aiSummary: '✅ @jessica.williams.art appears to be a genuine, well-established account.',
        notes: []
    },
    {
        _id: 'd4',
        username: 'user928374651',
        bio: '',
        followers: 3, following: 2100, accountAgeDays: 12, totalPosts: 0,
        profilePicture: '', isDefaultPicture: true, avgLikes: 0, avgComments: 0,
        riskScore: 85, riskLevel: 'high', confidence: 88, status: 'flagged',
        platform: 'twitter', scannedByName: 'Sarah Chen',
        scannedAt: new Date(Date.now() - 1 * 3600000).toISOString(),
        createdAt: new Date(Date.now() - 1 * 3600000).toISOString(),
        flaggedReasons: ['Very low followers with mass following', 'Profile mostly incomplete', 'No profile picture', 'Auto-generated username'],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 20, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 83, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 100, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 60, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 0, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 100, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 0, weight: 0.14 }
        },
        aiSummary: '⚠️ @user928374651 is a nearly empty account with bot-like behavior patterns.',
        notes: []
    },
    {
        _id: 'd5',
        username: 'sophia_beauty_tips',
        bio: 'Beauty & Skincare 💄 | Collabs DM me | Follow for follow! S4S! 🌟',
        followers: 2340, following: 3890, accountAgeDays: 90, totalPosts: 156,
        profilePicture: 'https://example.com/sophia.jpg', isDefaultPicture: false,
        avgLikes: 12, avgComments: 2,
        riskScore: 56, riskLevel: 'medium', confidence: 82, status: 'active',
        platform: 'instagram', scannedByName: 'James Miller',
        scannedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
        createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
        flaggedReasons: ['Bio contains suspicious keywords', 'Low engagement rate', 'Mass following pattern'],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 15, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 40, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 10, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 20, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 72, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 0, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 60, weight: 0.14 }
        },
        aiSummary: '⚡ @sophia_beauty_tips has some suspicious patterns suggesting possible inauthentic growth.',
        notes: []
    },
    {
        _id: 'd6',
        username: 'techreviewer_pro',
        bio: 'Tech reviews & unboxings | YouTube 100K+ | Business: tech@email.com',
        followers: 45600, following: 890, accountAgeDays: 1800, totalPosts: 1240,
        profilePicture: 'https://example.com/tech.jpg', isDefaultPicture: false,
        avgLikes: 1200, avgComments: 89, website: 'https://youtube.com/techreviewer',
        location: 'San Francisco, CA',
        riskScore: 3, riskLevel: 'low', confidence: 96, status: 'whitelisted',
        platform: 'youtube', scannedByName: 'Alex Rivera',
        scannedAt: new Date(Date.now() - 48 * 3600000).toISOString(),
        createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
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
        aiSummary: '✅ @techreviewer_pro is a verified authentic content creator with excellent engagement.',
        notes: []
    },
    {
        _id: 'd7',
        username: 'marketing__guru',
        bio: 'Make money fast 💰 Binary options expert 📊 Guaranteed returns! CashApp: $guru',
        followers: 890, following: 6700, accountAgeDays: 20, totalPosts: 67,
        profilePicture: 'https://example.com/guru.jpg', isDefaultPicture: false,
        avgLikes: 4, avgComments: 1,
        riskScore: 88, riskLevel: 'high', confidence: 93, status: 'banned',
        platform: 'twitter', scannedByName: 'Sarah Chen',
        scannedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
        createdAt: new Date(Date.now() - 6 * 3600000).toISOString(),
        flaggedReasons: ['Bio contains 6 suspicious keywords', 'Mass following', 'New account with high activity', 'Very low engagement'],
        factorBreakdown: {
            account_age_activity: { label: 'Account Age vs Activity', score: 45, weight: 0.18 },
            follower_following_ratio: { label: 'Follower/Following Ratio', score: 67, weight: 0.17 },
            profile_completeness: { label: 'Profile Completeness', score: 20, weight: 0.13 },
            posting_frequency: { label: 'Posting Frequency', score: 35, weight: 0.13 },
            bio_keywords: { label: 'Bio Keyword Analysis', score: 100, weight: 0.15 },
            profile_picture: { label: 'Profile Picture Analysis', score: 0, weight: 0.10 },
            engagement_rate: { label: 'Engagement Rate', score: 60, weight: 0.14 }
        },
        aiSummary: '⚠️ @marketing__guru is a classic scam account with financial spam and negligible engagement.',
        notes: [{ text: 'Confirmed scam account - banned', authorName: 'Sarah Chen', createdAt: new Date().toISOString() }]
    },
    {
        _id: 'd8',
        username: 'mike_travels_world',
        bio: 'Travel blogger ✈️ | 42 countries | Fuji X-T5 📷',
        followers: 23100, following: 1350, accountAgeDays: 890, totalPosts: 678,
        profilePicture: 'https://example.com/mike.jpg', isDefaultPicture: false,
        avgLikes: 890, avgComments: 67, website: 'https://miketravels.blog',
        location: 'Portland, OR',
        riskScore: 5, riskLevel: 'low', confidence: 94, status: 'active',
        platform: 'instagram', scannedByName: 'Alex Rivera',
        scannedAt: new Date(Date.now() - 72 * 3600000).toISOString(),
        createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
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
        aiSummary: '✅ @mike_travels_world is an authentic, established account with organic growth.',
        notes: []
    }
];

export const demoAlerts = [
    { _id: 'a1', type: 'high_risk', severity: 'critical', title: 'High Risk Profile Detected', message: '@totally_real_person_2847 scored 92/100', profileUsername: 'totally_real_person_2847', riskScore: 92, isRead: false, createdAt: new Date(Date.now() - 2 * 3600000).toISOString() },
    { _id: 'a2', type: 'high_risk', severity: 'critical', title: 'High Risk Profile Detected', message: '@user928374651 scored 85/100', profileUsername: 'user928374651', riskScore: 85, isRead: false, createdAt: new Date(Date.now() - 1 * 3600000).toISOString() },
    { _id: 'a3', type: 'high_risk', severity: 'high', title: 'High Risk Profile Detected', message: '@crypto_king_fx_official scored 78/100', profileUsername: 'crypto_king_fx_official', riskScore: 78, isRead: false, createdAt: new Date(Date.now() - 5 * 3600000).toISOString() },
    { _id: 'a4', type: 'high_risk', severity: 'critical', title: 'Profile Banned', message: '@marketing__guru banned. Score: 88/100', profileUsername: 'marketing__guru', riskScore: 88, isRead: true, createdAt: new Date(Date.now() - 6 * 3600000).toISOString() },
    { _id: 'a5', type: 'bulk_scan', severity: 'high', title: 'Bulk Scan Completed', message: '8 profiles scanned. 3 high-risk found.', riskScore: 52, isRead: true, createdAt: new Date(Date.now() - 24 * 3600000).toISOString() },
];

export const demoDashboardStats = {
    overview: { totalScanned: 847, flaggedToday: 12, highRiskCount: 156, resolvedCases: 423 },
    riskDistribution: [
        { name: 'low', value: 412 },
        { name: 'medium', value: 279 },
        { name: 'high', value: 156 },
    ],
    detectionsOverTime: Array.from({ length: 30 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (29 - i));
        return {
            date: d.toISOString().split('T')[0],
            count: Math.floor(Math.random() * 40) + 15,
            highRisk: Math.floor(Math.random() * 12) + 2,
        };
    }),
    topReasons: [
        { reason: 'Bio contains suspicious keywords', count: 234 },
        { reason: 'Mass following pattern detected', count: 189 },
        { reason: 'Low engagement rate for follower count', count: 156 },
        { reason: 'No profile picture set', count: 134 },
        { reason: 'New account with high activity', count: 112 },
        { reason: 'Username matches auto-generated pattern', count: 98 },
        { reason: 'Profile mostly incomplete', count: 87 },
        { reason: 'Rapid follower growth rate', count: 65 },
    ],
    heatmapData: Array.from({ length: 168 }, (_, i) => ({
        hour: i % 24,
        dayOfWeek: Math.floor(i / 24) + 1,
        count: Math.floor(Math.random() * 20),
        avgRisk: Math.floor(Math.random() * 60) + 20,
    })),
    recentActivity: [
        { action: 'PROFILE_SCAN', userName: 'James Miller', details: 'Scanned @totally_real_person_2847 — Risk: 92/100', createdAt: new Date(Date.now() - 2 * 3600000).toISOString() },
        { action: 'PROFILE_SCAN', userName: 'Sarah Chen', details: 'Scanned @crypto_king_fx_official — Risk: 78/100', createdAt: new Date(Date.now() - 5 * 3600000).toISOString() },
        { action: 'PROFILE_BANNED', userName: 'Sarah Chen', details: '@marketing__guru status changed to banned', createdAt: new Date(Date.now() - 6 * 3600000).toISOString() },
        { action: 'BULK_SCAN', userName: 'Alex Rivera', details: 'Bulk scanned 8 profiles. 3 high-risk detected.', createdAt: new Date(Date.now() - 24 * 3600000).toISOString() },
        { action: 'PROFILE_SCAN', userName: 'James Miller', details: 'Scanned @sophia_beauty_tips — Risk: 56/100', createdAt: new Date(Date.now() - 12 * 3600000).toISOString() },
    ]
};
