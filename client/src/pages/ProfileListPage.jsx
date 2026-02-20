import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { demoProfiles } from '../data/demoData';
import { getProfiles } from '../services/api';
import { Search, Filter, ChevronLeft, ChevronRight, User, ExternalLink, Shield } from 'lucide-react';

function RiskBadge({ level }) {
    const config = { high: 'badge-high', medium: 'badge-medium', low: 'badge-low' };
    return <span className={config[level] || 'text-dark-400 text-xs'}>{level?.toUpperCase()}</span>;
}

function StatusBadge({ status }) {
    const config = {
        active: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
        flagged: 'bg-red-500/15 text-red-400 border-red-500/30',
        whitelisted: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
        banned: 'bg-dark-500/30 text-dark-400 border-dark-500/30',
    };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${config[status] || config.active}`}>{status}</span>;
}

export default function ProfileListPage() {
    const { isDemo } = useAuth();
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [riskFilter, setRiskFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);

    useEffect(() => {
        async function fetchProfiles() {
            try {
                if (isDemo) {
                    setProfiles(demoProfiles);
                } else {
                    const { data } = await getProfiles({ page, search, riskLevel: riskFilter, status: statusFilter });
                    setProfiles(data.data.profiles);
                }
            } catch {
                setProfiles(demoProfiles);
            }
            setLoading(false);
        }
        fetchProfiles();
    }, [isDemo, page, search, riskFilter, statusFilter]);

    const filtered = profiles.filter(p => {
        if (search && !p.username.toLowerCase().includes(search.toLowerCase())) return false;
        if (riskFilter !== 'all' && p.riskLevel !== riskFilter) return false;
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;
        return true;
    });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl lg:text-3xl font-bold">Scanned Profiles</h1>
                <p className="text-dark-400 mt-1">View and manage all analyzed profiles</p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[250px]">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500" />
                    <input className="input-field !pl-12" placeholder="Search by username..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <select className="input-field !w-auto" value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)}>
                    <option value="all">All Risk Levels</option>
                    <option value="low">Low Risk</option>
                    <option value="medium">Medium Risk</option>
                    <option value="high">High Risk</option>
                </select>
                <select className="input-field !w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="flagged">Flagged</option>
                    <option value="whitelisted">Whitelisted</option>
                    <option value="banned">Banned</option>
                </select>
            </div>

            {/* Table */}
            {loading ? (
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
                </div>
            ) : filtered.length === 0 ? (
                <div className="glass-card-static flex flex-col items-center justify-center py-16">
                    <div className="w-16 h-16 rounded-full bg-dark-800/60 flex items-center justify-center mb-4">
                        <User size={28} className="text-dark-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-dark-400">No Profiles Found</h3>
                    <p className="text-sm text-dark-500 mt-1">Try adjusting your search or filters</p>
                </div>
            ) : (
                <div className="glass-card-static !p-0 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-dark-700/50">
                                    <th className="text-left text-xs font-semibold text-dark-400 uppercase tracking-wider px-6 py-4">Username</th>
                                    <th className="text-left text-xs font-semibold text-dark-400 uppercase tracking-wider px-6 py-4">Risk Score</th>
                                    <th className="text-left text-xs font-semibold text-dark-400 uppercase tracking-wider px-6 py-4">Risk Level</th>
                                    <th className="text-left text-xs font-semibold text-dark-400 uppercase tracking-wider px-6 py-4">Status</th>
                                    <th className="text-left text-xs font-semibold text-dark-400 uppercase tracking-wider px-6 py-4">Platform</th>
                                    <th className="text-left text-xs font-semibold text-dark-400 uppercase tracking-wider px-6 py-4">Scanned By</th>
                                    <th className="text-left text-xs font-semibold text-dark-400 uppercase tracking-wider px-6 py-4">Date</th>
                                    <th className="text-right text-xs font-semibold text-dark-400 uppercase tracking-wider px-6 py-4">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((profile) => (
                                    <tr key={profile._id} className="border-b border-dark-800/30 hover:bg-dark-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500/30 to-accent-500/30 flex items-center justify-center text-sm font-bold text-primary-300 flex-shrink-0">
                                                    {profile.username.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-medium text-dark-200 font-mono text-sm">@{profile.username}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 h-2 rounded-full bg-dark-700 overflow-hidden">
                                                    <div className={`h-full rounded-full ${profile.riskScore >= 70 ? 'bg-red-500' : profile.riskScore >= 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                                        style={{ width: `${profile.riskScore}%` }} />
                                                </div>
                                                <span className="text-sm font-mono text-dark-300">{profile.riskScore}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4"><RiskBadge level={profile.riskLevel} /></td>
                                        <td className="px-6 py-4"><StatusBadge status={profile.status} /></td>
                                        <td className="px-6 py-4"><span className="text-sm text-dark-400 capitalize">{profile.platform}</span></td>
                                        <td className="px-6 py-4"><span className="text-sm text-dark-400">{profile.scannedByName}</span></td>
                                        <td className="px-6 py-4"><span className="text-sm text-dark-500">{new Date(profile.scannedAt || profile.createdAt).toLocaleDateString()}</span></td>
                                        <td className="px-6 py-4 text-right">
                                            <Link to={`/profiles/${profile._id}`} className="inline-flex items-center gap-1 text-primary-400 hover:text-primary-300 text-sm font-medium">
                                                View <ExternalLink size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
