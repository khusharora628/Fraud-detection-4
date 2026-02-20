import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { demoProfiles } from '../data/demoData';
import { GitCompare, ArrowRight } from 'lucide-react';

export default function ComparePage() {
    const { isDemo } = useAuth();
    const [leftId, setLeftId] = useState('d1');
    const [rightId, setRightId] = useState('d3');

    const profiles = demoProfiles;
    const left = profiles.find(p => p._id === leftId) || profiles[0];
    const right = profiles.find(p => p._id === rightId) || profiles[2];

    const metrics = [
        { key: 'riskScore', label: 'Risk Score' },
        { key: 'followers', label: 'Followers' },
        { key: 'following', label: 'Following' },
        { key: 'totalPosts', label: 'Total Posts' },
        { key: 'accountAgeDays', label: 'Account Age (days)' },
        { key: 'avgLikes', label: 'Avg Likes' },
        { key: 'avgComments', label: 'Avg Comments' },
        { key: 'confidence', label: 'Confidence' },
    ];

    const getBadge = (level) => level === 'high' ? 'badge-high' : level === 'medium' ? 'badge-medium' : 'badge-low';

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl lg:text-3xl font-bold">Compare Profiles</h1>
                <p className="text-dark-400 mt-1">Side-by-side comparison of two scanned profiles</p>
            </div>

            {/* Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm text-dark-400 mb-2">Profile A</label>
                    <select className="input-field" value={leftId} onChange={(e) => setLeftId(e.target.value)}>
                        {profiles.map(p => <option key={p._id} value={p._id}>@{p.username} (Score: {p.riskScore})</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm text-dark-400 mb-2">Profile B</label>
                    <select className="input-field" value={rightId} onChange={(e) => setRightId(e.target.value)}>
                        {profiles.map(p => <option key={p._id} value={p._id}>@{p.username} (Score: {p.riskScore})</option>)}
                    </select>
                </div>
            </div>

            {/* Comparison Cards */}
            <div className="grid md:grid-cols-2 gap-6">
                {[left, right].map((profile, idx) => (
                    <div key={idx} className="glass-card-static">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold font-mono text-primary-400">@{profile.username}</h3>
                            <span className={getBadge(profile.riskLevel)}>{profile.riskLevel?.toUpperCase()} — {profile.riskScore}</span>
                        </div>
                        {/* Risk Circle */}
                        <div className="flex justify-center mb-4">
                            <div className="relative w-28 h-28">
                                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                                    <circle cx="60" cy="60" r="50" fill="transparent" stroke="#1e293b" strokeWidth="8" />
                                    <circle cx="60" cy="60" r="50" fill="transparent"
                                        stroke={profile.riskLevel === 'high' ? '#ef4444' : profile.riskLevel === 'medium' ? '#f59e0b' : '#10b981'}
                                        strokeWidth="8" strokeLinecap="round"
                                        strokeDasharray={`${profile.riskScore * 3.14} 314`} />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-2xl font-bold">{profile.riskScore}</span>
                                    <span className="text-xs text-dark-400">/ 100</span>
                                </div>
                            </div>
                        </div>
                        <p className="text-sm text-dark-400 text-center mb-4">{profile.bio?.substring(0, 80)}{profile.bio?.length > 80 ? '...' : ''}</p>

                        {/* Factor Bars */}
                        {profile.factorBreakdown && Object.entries(profile.factorBreakdown).map(([key, factor]) => (
                            <div key={key} className="mb-2">
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-dark-400">{factor.label}</span>
                                    <span className="text-dark-500 font-mono">{Math.round(factor.score)}%</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-dark-700 overflow-hidden">
                                    <div className={`h-full rounded-full ${factor.score >= 70 ? 'bg-red-500' : factor.score >= 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                        style={{ width: `${factor.score}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            {/* Metrics Table */}
            <div className="glass-card-static !p-0 overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-dark-700/50">
                            <th className="text-left text-xs font-semibold text-dark-400 uppercase px-6 py-4">Metric</th>
                            <th className="text-center text-xs font-semibold text-primary-400 uppercase px-6 py-4">@{left.username}</th>
                            <th className="text-center text-xs font-semibold text-primary-400 uppercase px-6 py-4">@{right.username}</th>
                            <th className="text-center text-xs font-semibold text-dark-400 uppercase px-6 py-4">Diff</th>
                        </tr>
                    </thead>
                    <tbody>
                        {metrics.map(({ key, label }) => {
                            const lv = left[key] || 0, rv = right[key] || 0, diff = lv - rv;
                            return (
                                <tr key={key} className="border-b border-dark-800/30">
                                    <td className="px-6 py-3 text-sm text-dark-300">{label}</td>
                                    <td className="px-6 py-3 text-sm text-center font-mono">{lv.toLocaleString()}</td>
                                    <td className="px-6 py-3 text-sm text-center font-mono">{rv.toLocaleString()}</td>
                                    <td className={`px-6 py-3 text-sm text-center font-mono ${diff > 0 ? 'text-red-400' : diff < 0 ? 'text-emerald-400' : 'text-dark-500'}`}>
                                        {diff > 0 ? '+' : ''}{diff.toLocaleString()}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
