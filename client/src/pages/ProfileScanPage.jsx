import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { demoProfiles } from '../data/demoData';
import { scanProfile } from '../services/api';
import { Search, User, FileText, Users, Calendar, Image, Globe, MapPin, ThumbsUp, MessageSquare, Loader2, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import toast from 'react-hot-toast';

function RiskBadge({ level, score }) {
    const config = {
        high: 'badge-high', medium: 'badge-medium', low: 'badge-low',
    };
    return <span className={config[level] || 'badge-low'}>{level?.toUpperCase()} — {score}/100</span>;
}

function ProgressBar({ label, score, color }) {
    const getColor = (s) => s >= 70 ? 'from-red-500 to-red-400' : s >= 40 ? 'from-amber-500 to-amber-400' : 'from-emerald-500 to-emerald-400';
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
                <span className="text-dark-300">{label}</span>
                <span className="text-dark-400 font-mono">{score}%</span>
            </div>
            <div className="progress-bar">
                <div className={`progress-fill bg-gradient-to-r ${color || getColor(score)}`} style={{ width: `${score}%` }} />
            </div>
        </div>
    );
}

export default function ProfileScanPage() {
    const { isDemo } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [form, setForm] = useState({
        username: '', bio: '', followers: '', following: '',
        accountAgeDays: '', totalPosts: '', profilePicture: '',
        isDefaultPicture: false, avgLikes: '', avgComments: '',
        website: '', location: '', platform: 'instagram'
    });

    const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

    const handleScan = async (e) => {
        e.preventDefault();
        if (!form.username.trim()) { toast.error('Username is required'); return; }

        setLoading(true);
        setResult(null);

        const payload = {
            ...form,
            followers: parseInt(form.followers) || 0,
            following: parseInt(form.following) || 0,
            accountAgeDays: parseInt(form.accountAgeDays) || 1,
            totalPosts: parseInt(form.totalPosts) || 0,
            avgLikes: parseFloat(form.avgLikes) || 0,
            avgComments: parseFloat(form.avgComments) || 0,
        };

        try {
            if (isDemo) {
                // Simulate scan with local scoring
                await new Promise(r => setTimeout(r, 1500));
                const fakeScore = Math.min(
                    Math.round(
                        (payload.followers < 100 && payload.following > 1000 ? 25 : 0) +
                        (!payload.bio || payload.bio.length < 5 ? 15 : 0) +
                        (!payload.profilePicture ? 15 : 0) +
                        (payload.accountAgeDays < 30 && payload.totalPosts > 50 ? 20 : 0) +
                        (payload.followers > 1000 && payload.avgLikes < 5 ? 20 : 0) +
                        Math.random() * 10
                    ), 100);
                const level = fakeScore >= 70 ? 'high' : fakeScore >= 40 ? 'medium' : 'low';
                const reasons = [];
                if (payload.followers < 100 && payload.following > 1000) reasons.push('Mass following with minimal followers');
                if (!payload.bio || payload.bio.length < 5) reasons.push('Missing or very short bio');
                if (!payload.profilePicture) reasons.push('No profile picture');
                if (payload.accountAgeDays < 30 && payload.totalPosts > 50) reasons.push('New account with high activity');

                setResult({
                    ...payload,
                    _id: 'scan_' + Date.now(),
                    riskScore: fakeScore,
                    riskLevel: level,
                    confidence: 60 + Math.floor(reasons.length * 8),
                    flaggedReasons: reasons,
                    factorBreakdown: {
                        account_age_activity: { label: 'Account Age vs Activity', score: payload.accountAgeDays < 30 ? 60 : 10 },
                        follower_following_ratio: { label: 'Follower/Following Ratio', score: payload.following > payload.followers * 5 ? 70 : 15 },
                        profile_completeness: { label: 'Profile Completeness', score: (!payload.bio ? 40 : 0) + (!payload.profilePicture ? 40 : 0) },
                        posting_frequency: { label: 'Posting Frequency', score: payload.totalPosts / Math.max(payload.accountAgeDays, 1) > 5 ? 60 : 10 },
                        bio_keywords: { label: 'Bio Keyword Analysis', score: payload.bio?.toLowerCase().includes('follow') ? 50 : 5 },
                        profile_picture: { label: 'Profile Picture Analysis', score: !payload.profilePicture ? 100 : 0 },
                        engagement_rate: { label: 'Engagement Rate', score: payload.followers > 1000 && payload.avgLikes < 10 ? 60 : 10 }
                    },
                    aiSummary: `Analysis of @${payload.username}: Risk score ${fakeScore}/100 (${level}). ${reasons.length ? 'Key findings: ' + reasons.join('; ') : 'No significant risk factors detected.'}`
                });

                toast.success('Scan complete!');
            } else {
                const { data } = await scanProfile(payload);
                setResult(data.data);
                toast.success('Profile scanned successfully!');
            }
        } catch (err) {
            toast.error('Scan failed: ' + (err.response?.data?.message || err.message));
        }
        setLoading(false);
    };

    const loadSample = () => {
        const sample = demoProfiles[Math.floor(Math.random() * demoProfiles.length)];
        setForm({
            username: sample.username,
            bio: sample.bio,
            followers: String(sample.followers),
            following: String(sample.following),
            accountAgeDays: String(sample.accountAgeDays),
            totalPosts: String(sample.totalPosts),
            profilePicture: sample.profilePicture,
            isDefaultPicture: sample.isDefaultPicture,
            avgLikes: String(sample.avgLikes),
            avgComments: String(sample.avgComments),
            website: sample.website || '',
            location: sample.location || '',
            platform: sample.platform || 'instagram'
        });
        setResult(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold">Scan Profile</h1>
                    <p className="text-dark-400 mt-1">Analyze a user profile for fake account indicators</p>
                </div>
                <button onClick={loadSample} className="btn-secondary text-sm !py-2">Load Sample Data</button>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Form */}
                <form onSubmit={handleScan} className="glass-card-static space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2"><User size={18} className="text-primary-400" /> Profile Data</h3>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-sm text-dark-400 mb-1">Username *</label>
                            <input className="input-field" value={form.username} onChange={e => update('username', e.target.value)} placeholder="@username" required />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm text-dark-400 mb-1">Bio</label>
                            <textarea className="input-field h-20 resize-none" value={form.bio} onChange={e => update('bio', e.target.value)} placeholder="Profile bio text..." />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-400 mb-1">Followers</label>
                            <input type="number" className="input-field" value={form.followers} onChange={e => update('followers', e.target.value)} placeholder="0" />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-400 mb-1">Following</label>
                            <input type="number" className="input-field" value={form.following} onChange={e => update('following', e.target.value)} placeholder="0" />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-400 mb-1">Account Age (days)</label>
                            <input type="number" className="input-field" value={form.accountAgeDays} onChange={e => update('accountAgeDays', e.target.value)} placeholder="365" />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-400 mb-1">Total Posts</label>
                            <input type="number" className="input-field" value={form.totalPosts} onChange={e => update('totalPosts', e.target.value)} placeholder="0" />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-400 mb-1">Avg Likes</label>
                            <input type="number" className="input-field" value={form.avgLikes} onChange={e => update('avgLikes', e.target.value)} placeholder="0" />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-400 mb-1">Avg Comments</label>
                            <input type="number" className="input-field" value={form.avgComments} onChange={e => update('avgComments', e.target.value)} placeholder="0" />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-400 mb-1">Website</label>
                            <input className="input-field" value={form.website} onChange={e => update('website', e.target.value)} placeholder="https://..." />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-400 mb-1">Location</label>
                            <input className="input-field" value={form.location} onChange={e => update('location', e.target.value)} placeholder="City, Country" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm text-dark-400 mb-1">Profile Picture URL</label>
                            <input className="input-field" value={form.profilePicture} onChange={e => update('profilePicture', e.target.value)} placeholder="https://... (leave empty for none)" />
                        </div>
                        <div className="col-span-2 flex items-center gap-2">
                            <input type="checkbox" id="defaultPic" checked={form.isDefaultPicture} onChange={e => update('isDefaultPicture', e.target.checked)}
                                className="w-4 h-4 rounded border-dark-600 bg-dark-800 text-primary-500 focus:ring-primary-500/30" />
                            <label htmlFor="defaultPic" className="text-sm text-dark-400">Is using default/stock profile picture</label>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                        {loading ? <><Loader2 size={18} className="animate-spin" /> Analyzing...</> : <><Search size={18} /> Analyze Profile</>}
                    </button>
                </form>

                {/* Results */}
                <div className="space-y-6">
                    {!result && !loading && (
                        <div className="glass-card-static flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                            <div className="w-20 h-20 rounded-full bg-dark-800/60 flex items-center justify-center mb-4">
                                <Search size={32} className="text-dark-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-dark-400">No Scan Results Yet</h3>
                            <p className="text-sm text-dark-500 mt-2">Enter profile data and click "Analyze" to get a risk assessment</p>
                        </div>
                    )}

                    {loading && (
                        <div className="glass-card-static flex flex-col items-center justify-center h-full min-h-[400px]">
                            <div className="relative w-24 h-24">
                                <div className="absolute inset-0 rounded-full border-4 border-dark-700" />
                                <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
                                <div className="absolute inset-3 rounded-full border-4 border-accent-500 border-b-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
                            </div>
                            <p className="text-dark-400 mt-6 font-medium">Analyzing profile...</p>
                            <p className="text-dark-500 text-sm mt-1">Running 7 risk factor checks</p>
                        </div>
                    )}

                    {result && (
                        <>
                            {/* Risk Score */}
                            <div className="glass-card-static animate-slide-up">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold">Risk Assessment</h3>
                                    <RiskBadge level={result.riskLevel} score={result.riskScore} />
                                </div>

                                {/* Score Circle */}
                                <div className="flex items-center gap-8 mb-6">
                                    <div className="relative w-32 h-32 flex-shrink-0">
                                        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                                            <circle cx="60" cy="60" r="52" fill="transparent" stroke="#1e293b" strokeWidth="8" />
                                            <circle cx="60" cy="60" r="52" fill="transparent"
                                                stroke={result.riskLevel === 'high' ? '#ef4444' : result.riskLevel === 'medium' ? '#f59e0b' : '#10b981'}
                                                strokeWidth="8" strokeLinecap="round"
                                                strokeDasharray={`${result.riskScore * 3.27} 327`}
                                                className="transition-all duration-1000" />
                                        </svg>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                            <span className="text-3xl font-bold">{result.riskScore}</span>
                                            <span className="text-xs text-dark-400">/ 100</span>
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-dark-300 mb-2">Confidence: <span className="font-semibold text-white">{result.confidence}%</span></p>
                                        <p className="text-sm text-dark-300">Username: <span className="font-mono text-primary-400">@{result.username}</span></p>
                                        {result.flaggedReasons?.length > 0 && (
                                            <div className="mt-3">
                                                <p className="text-xs text-dark-500 mb-1">Flagged Reasons:</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {result.flaggedReasons.slice(0, 3).map((r, i) => (
                                                        <span key={i} className="text-xs bg-red-500/10 text-red-400 px-2 py-1 rounded-lg">{r}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Factor Breakdown */}
                            <div className="glass-card-static animate-slide-up" style={{ animationDelay: '0.1s' }}>
                                <h3 className="text-lg font-semibold mb-4">Risk Factor Breakdown</h3>
                                <div className="space-y-4">
                                    {result.factorBreakdown && Object.entries(result.factorBreakdown).map(([key, factor]) => (
                                        <ProgressBar key={key} label={factor.label} score={Math.round(factor.score)} />
                                    ))}
                                </div>
                            </div>

                            {/* AI Summary */}
                            {result.aiSummary && (
                                <div className="glass-card-static animate-slide-up" style={{ animationDelay: '0.2s' }}>
                                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><Info size={18} className="text-accent-400" /> AI Summary</h3>
                                    <p className="text-sm text-dark-300 leading-relaxed whitespace-pre-line">{result.aiSummary}</p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
