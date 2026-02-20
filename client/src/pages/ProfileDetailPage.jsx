import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { demoProfiles } from '../data/demoData';
import { getProfile, flagProfile, addNote } from '../services/api';
import { ArrowLeft, Shield, Flag, CheckCircle, Ban, MessageSquare, Send, Calendar, Users, FileText, Globe, MapPin, Info, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfileDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDemo, user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [noteText, setNoteText] = useState('');
    const [actionLoading, setActionLoading] = useState('');

    useEffect(() => {
        async function fetchProfile() {
            try {
                if (isDemo) {
                    const found = demoProfiles.find(p => p._id === id);
                    setProfile(found || demoProfiles[0]);
                } else {
                    const { data } = await getProfile(id);
                    setProfile(data.data);
                }
            } catch {
                const found = demoProfiles.find(p => p._id === id);
                setProfile(found || demoProfiles[0]);
            }
            setLoading(false);
        }
        fetchProfile();
    }, [id, isDemo]);

    const handleStatusChange = async (status) => {
        setActionLoading(status);
        try {
            if (!isDemo) await flagProfile(id, status);
            setProfile(prev => ({ ...prev, status }));
            toast.success(`Profile ${status}`);
        } catch (err) {
            toast.error('Action failed');
        }
        setActionLoading('');
    };

    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!noteText.trim()) return;
        try {
            if (!isDemo) await addNote(id, noteText);
            setProfile(prev => ({
                ...prev,
                notes: [...(prev.notes || []), { text: noteText, authorName: user?.name || 'You', createdAt: new Date().toISOString() }]
            }));
            setNoteText('');
            toast.success('Note added');
        } catch { toast.error('Failed to add note'); }
    };

    if (loading) {
        return <div className="space-y-6">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-48 rounded-2xl" />)}</div>;
    }
    if (!profile) {
        return <div className="glass-card-static text-center py-16"><h2 className="text-xl text-dark-400">Profile not found</h2></div>;
    }

    const riskColor = profile.riskLevel === 'high' ? '#ef4444' : profile.riskLevel === 'medium' ? '#f59e0b' : '#10b981';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="btn-secondary !p-2"><ArrowLeft size={18} /></button>
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-3">
                        @{profile.username}
                        <span className={profile.riskLevel === 'high' ? 'badge-high' : profile.riskLevel === 'medium' ? 'badge-medium' : 'badge-low'}>
                            {profile.riskLevel?.toUpperCase()} — {profile.riskScore}/100
                        </span>
                    </h1>
                    <p className="text-dark-400 text-sm mt-1">{profile.platform} • Scanned by {profile.scannedByName} • {new Date(profile.scannedAt || profile.createdAt).toLocaleString()}</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left Column: Profile Info + Actions */}
                <div className="space-y-6">
                    {/* Profile Info */}
                    <div className="glass-card-static">
                        <h3 className="text-lg font-semibold mb-4">Profile Information</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between"><span className="text-dark-400">Username</span><span className="font-mono text-primary-400">@{profile.username}</span></div>
                            <div className="flex justify-between"><span className="text-dark-400">Followers</span><span className="font-medium">{profile.followers?.toLocaleString()}</span></div>
                            <div className="flex justify-between"><span className="text-dark-400">Following</span><span className="font-medium">{profile.following?.toLocaleString()}</span></div>
                            <div className="flex justify-between"><span className="text-dark-400">Posts</span><span className="font-medium">{profile.totalPosts?.toLocaleString()}</span></div>
                            <div className="flex justify-between"><span className="text-dark-400">Account Age</span><span className="font-medium">{profile.accountAgeDays} days</span></div>
                            <div className="flex justify-between"><span className="text-dark-400">Avg Likes</span><span className="font-medium">{profile.avgLikes}</span></div>
                            <div className="flex justify-between"><span className="text-dark-400">Avg Comments</span><span className="font-medium">{profile.avgComments}</span></div>
                            {profile.website && <div className="flex justify-between"><span className="text-dark-400">Website</span><span className="text-accent-400 truncate ml-4">{profile.website}</span></div>}
                            {profile.location && <div className="flex justify-between"><span className="text-dark-400">Location</span><span>{profile.location}</span></div>}
                        </div>
                        {profile.bio && (
                            <div className="mt-4 p-3 rounded-xl bg-dark-800/40">
                                <p className="text-xs text-dark-500 mb-1">Bio</p>
                                <p className="text-sm text-dark-300">{profile.bio}</p>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="glass-card-static">
                        <h3 className="text-lg font-semibold mb-4">Actions</h3>
                        <div className="grid grid-cols-3 gap-3">
                            <button onClick={() => handleStatusChange('flagged')} disabled={profile.status === 'flagged' || !!actionLoading}
                                className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all text-sm ${profile.status === 'flagged' ? 'bg-red-500/15 border-red-500/30 text-red-400' : 'border-dark-700/50 text-dark-400 hover:border-red-500/30 hover:text-red-400'}`}>
                                <Flag size={18} /> Flag
                            </button>
                            <button onClick={() => handleStatusChange('whitelisted')} disabled={profile.status === 'whitelisted' || !!actionLoading}
                                className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all text-sm ${profile.status === 'whitelisted' ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'border-dark-700/50 text-dark-400 hover:border-emerald-500/30 hover:text-emerald-400'}`}>
                                <CheckCircle size={18} /> Whitelist
                            </button>
                            <button onClick={() => handleStatusChange('banned')} disabled={profile.status === 'banned' || !!actionLoading}
                                className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all text-sm ${profile.status === 'banned' ? 'bg-dark-500/30 border-dark-500/30 text-dark-400' : 'border-dark-700/50 text-dark-400 hover:border-dark-500/30'}`}>
                                <Ban size={18} /> Ban
                            </button>
                        </div>
                    </div>
                </div>

                {/* Middle Column: Risk Analysis */}
                <div className="space-y-6">
                    {/* Risk Score Circle */}
                    <div className="glass-card-static flex flex-col items-center">
                        <div className="relative w-40 h-40 mb-4">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                                <circle cx="60" cy="60" r="52" fill="transparent" stroke="#1e293b" strokeWidth="8" />
                                <circle cx="60" cy="60" r="52" fill="transparent" stroke={riskColor}
                                    strokeWidth="8" strokeLinecap="round"
                                    strokeDasharray={`${profile.riskScore * 3.27} 327`} className="transition-all duration-1000" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-4xl font-bold">{profile.riskScore}</span>
                                <span className="text-xs text-dark-400">Risk Score</span>
                            </div>
                        </div>
                        <p className="text-sm text-dark-400">Confidence: <span className="font-semibold text-white">{profile.confidence}%</span></p>
                    </div>

                    {/* Factor Breakdown */}
                    <div className="glass-card-static">
                        <h3 className="text-lg font-semibold mb-4">Risk Factor Breakdown</h3>
                        <div className="space-y-4">
                            {profile.factorBreakdown && Object.entries(profile.factorBreakdown).map(([key, factor]) => (
                                <div key={key} className="space-y-1.5">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-dark-300">{factor.label}</span>
                                        <span className="font-mono text-dark-400">{Math.round(factor.score)}%</span>
                                    </div>
                                    <div className="progress-bar">
                                        <div className={`progress-fill bg-gradient-to-r ${factor.score >= 70 ? 'from-red-500 to-red-400' : factor.score >= 40 ? 'from-amber-500 to-amber-400' : 'from-emerald-500 to-emerald-400'}`}
                                            style={{ width: `${factor.score}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Flags, Summary, Notes */}
                <div className="space-y-6">
                    {/* Flagged Reasons */}
                    {profile.flaggedReasons?.length > 0 && (
                        <div className="glass-card-static">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><AlertTriangle size={18} className="text-red-400" /> Flagged Reasons</h3>
                            <div className="space-y-2">
                                {profile.flaggedReasons.map((reason, i) => (
                                    <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-red-500/5 border border-red-500/10">
                                        <span className="text-red-400 mt-0.5">•</span>
                                        <span className="text-sm text-dark-300">{reason}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* AI Summary */}
                    {profile.aiSummary && (
                        <div className="glass-card-static">
                            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><Info size={18} className="text-accent-400" /> AI Summary</h3>
                            <p className="text-sm text-dark-300 leading-relaxed whitespace-pre-line">{profile.aiSummary}</p>
                        </div>
                    )}

                    {/* Notes */}
                    <div className="glass-card-static">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><MessageSquare size={18} className="text-primary-400" /> Notes</h3>
                        <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
                            {(!profile.notes || profile.notes.length === 0) ? (
                                <p className="text-sm text-dark-500 text-center py-4">No notes yet</p>
                            ) : (
                                profile.notes.map((note, i) => (
                                    <div key={i} className="p-3 rounded-xl bg-dark-800/40">
                                        <p className="text-sm text-dark-300">{note.text}</p>
                                        <p className="text-xs text-dark-500 mt-1">{note.authorName} • {new Date(note.createdAt).toLocaleString()}</p>
                                    </div>
                                ))
                            )}
                        </div>
                        <form onSubmit={handleAddNote} className="flex gap-2">
                            <input className="input-field text-sm" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add a note..." />
                            <button type="submit" className="btn-primary !py-2 !px-4"><Send size={16} /></button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
