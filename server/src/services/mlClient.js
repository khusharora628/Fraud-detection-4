const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

async function analyzeProfile(profileData) {
    try {
        const response = await fetch(`${ML_SERVICE_URL}/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: profileData.username || '',
                bio: profileData.bio || '',
                followers: profileData.followers || 0,
                following: profileData.following || 0,
                account_age_days: profileData.accountAgeDays || 1,
                total_posts: profileData.totalPosts || 0,
                profile_picture: profileData.profilePicture || '',
                is_default_picture: profileData.isDefaultPicture || false,
                avg_likes: profileData.avgLikes || 0,
                avg_comments: profileData.avgComments || 0,
                website: profileData.website || '',
                location: profileData.location || '',
                avg_posts_per_week: profileData.avgPostsPerWeek || 0
            })
        });

        const data = await response.json();
        if (data.success) {
            return data.data;
        }
        throw new Error(data.detail || 'ML service error');
    } catch (error) {
        console.warn('ML service unavailable, using fallback scoring:', error.message);
        return fallbackScoring(profileData);
    }
}

async function analyzeBatch(profiles) {
    try {
        const payload = profiles.map(p => ({
            username: p.username || '',
            bio: p.bio || '',
            followers: p.followers || 0,
            following: p.following || 0,
            account_age_days: p.accountAgeDays || 1,
            total_posts: p.totalPosts || 0,
            profile_picture: p.profilePicture || '',
            is_default_picture: p.isDefaultPicture || false,
            avg_likes: p.avgLikes || 0,
            avg_comments: p.avgComments || 0,
            website: p.website || '',
            location: p.location || '',
            avg_posts_per_week: p.avgPostsPerWeek || 0
        }));

        const response = await fetch(`${ML_SERVICE_URL}/analyze-batch`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profiles: payload })
        });

        const data = await response.json();
        if (data.success) {
            return data.data;
        }
        throw new Error('Batch analysis failed');
    } catch (error) {
        console.warn('ML batch service unavailable, using fallback:', error.message);
        const results = profiles.map(p => ({ ...fallbackScoring(p), username: p.username }));
        return {
            results,
            summary: {
                total: results.length,
                high_risk: results.filter(r => r.risk_level === 'high').length,
                medium_risk: results.filter(r => r.risk_level === 'medium').length,
                low_risk: results.filter(r => r.risk_level === 'low').length,
                avg_risk_score: Math.round(results.reduce((a, r) => a + r.risk_score, 0) / results.length)
            }
        };
    }
}

function fallbackScoring(profile) {
    let score = 0;
    const reasons = [];

    // Simple heuristic fallback when ML service is down
    if (profile.followers > 1000 && profile.following > 5000) {
        score += 20; reasons.push('Mass following pattern');
    }
    if (!profile.bio || profile.bio.length < 5) {
        score += 15; reasons.push('Missing or very short bio');
    }
    if (!profile.profilePicture || profile.profilePicture === 'default') {
        score += 15; reasons.push('No profile picture');
    }
    if (profile.accountAgeDays < 30 && profile.totalPosts > 100) {
        score += 20; reasons.push('New account with high activity');
    }
    if (profile.followers > 5000 && profile.avgLikes < 10) {
        score += 20; reasons.push('Low engagement rate');
    }

    score = Math.min(score, 100);
    const risk_level = score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low';

    return {
        risk_score: score,
        risk_level,
        confidence: 60,
        flagged_reasons: reasons,
        factor_breakdown: {},
        summary: `Fallback analysis: Risk score ${score}/100 (${risk_level}). ML service was unavailable.`
    };
}

module.exports = { analyzeProfile, analyzeBatch };
