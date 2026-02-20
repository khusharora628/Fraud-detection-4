import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { demoDashboardStats, demoProfiles, demoAlerts } from '../data/demoData';
import { getDashboardStats } from '../services/api';
import { BarChart3, Users, AlertTriangle, CheckCircle, TrendingUp, Activity, Clock, Shield } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts';

const RISK_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

function StatsCard({ icon: Icon, label, value, change, color = 'primary' }) {
    const colorMap = {
        primary: 'from-primary-500/20 to-primary-600/20 text-primary-400 border-primary-500/30',
        blue: 'from-accent-500/20 to-accent-600/20 text-accent-400 border-accent-500/30',
        red: 'from-red-500/20 to-red-600/20 text-red-400 border-red-500/30',
        green: 'from-emerald-500/20 to-emerald-600/20 text-emerald-400 border-emerald-500/30',
    };

    return (
        <div className="glass-card group animate-fade-in">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-dark-400 text-sm font-medium">{label}</p>
                    <p className="text-3xl font-bold mt-2 text-white">{typeof value === 'number' ? value.toLocaleString() : value}</p>
                    {change && <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1"><TrendingUp size={12} />{change}</p>}
                </div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colorMap[color]} flex items-center justify-center border`}>
                    <Icon size={22} />
                </div>
            </div>
        </div>
    );
}

function ChartTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="glass-sm rounded-xl p-3 text-sm">
            <p className="text-dark-300 font-medium mb-1">{label}</p>
            {payload.map((item, i) => (
                <p key={i} style={{ color: item.color }} className="text-xs">{item.name}: {item.value}</p>
            ))}
        </div>
    );
}

export default function DashboardPage() {
    const { isDemo } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                if (isDemo) {
                    setStats(demoDashboardStats);
                } else {
                    const { data } = await getDashboardStats();
                    setStats(data.data);
                }
            } catch {
                setStats(demoDashboardStats);
            }
            setLoading(false);
        }
        fetchStats();
    }, [isDemo]);

    if (loading || !stats) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
                </div>
                <div className="grid lg:grid-cols-2 gap-6">
                    {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-80 rounded-2xl" />)}
                </div>
            </div>
        );
    }

    const { overview, riskDistribution, detectionsOverTime, topReasons, recentActivity } = stats;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl lg:text-3xl font-bold">Dashboard</h1>
                <p className="text-dark-400 mt-1">Overview of fake profile detection activity</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard icon={BarChart3} label="Total Scanned" value={overview.totalScanned} change="+12% this week" color="primary" />
                <StatsCard icon={AlertTriangle} label="Flagged Today" value={overview.flaggedToday} change="+3 since yesterday" color="red" />
                <StatsCard icon={Shield} label="High Risk" value={overview.highRiskCount} color="red" />
                <StatsCard icon={CheckCircle} label="Resolved Cases" value={overview.resolvedCases} change="+8% this month" color="green" />
            </div>

            {/* Charts Row 1 */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Line Chart - Detections Over Time */}
                <div className="glass-card-static animate-fade-in">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><TrendingUp size={18} className="text-primary-400" /> Detections Over Time</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <AreaChart data={detectionsOverTime}>
                            <defs>
                                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => v.slice(5)} />
                            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                            <Tooltip content={<ChartTooltip />} />
                            <Area type="monotone" dataKey="count" stroke="#7c3aed" fill="url(#colorCount)" strokeWidth={2} name="Total" />
                            <Area type="monotone" dataKey="highRisk" stroke="#ef4444" fill="url(#colorHigh)" strokeWidth={2} name="High Risk" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Pie Chart - Risk Distribution */}
                <div className="glass-card-static animate-fade-in">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Activity size={18} className="text-primary-400" /> Risk Distribution</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <Pie
                                data={riskDistribution}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={110}
                                paddingAngle={3}
                                dataKey="value"
                                nameKey="name"
                            >
                                {riskDistribution.map((entry) => (
                                    <Cell key={entry.name} fill={RISK_COLORS[entry.name]} stroke="transparent" />
                                ))}
                            </Pie>
                            <Tooltip content={<ChartTooltip />} />
                            <Legend formatter={(v) => <span className="text-dark-300 capitalize text-sm">{v}</span>} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Bar Chart - Top Flagged Reasons */}
                <div className="glass-card-static animate-fade-in">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><BarChart3 size={18} className="text-primary-400" /> Top Flagged Reasons</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topReasons.slice(0, 6)} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                            <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                            <YAxis dataKey="reason" type="category" width={180} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                            <Tooltip content={<ChartTooltip />} />
                            <Bar dataKey="count" fill="#7c3aed" radius={[0, 6, 6, 0]} name="Count">
                                {topReasons.slice(0, 6).map((_, i) => (
                                    <Cell key={i} fill={`hsl(${265 + i * 15}, 70%, ${55 - i * 5}%)`} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Recent Activity & Alerts */}
                <div className="glass-card-static animate-fade-in">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Clock size={18} className="text-primary-400" /> Recent Activity</h3>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                        {(recentActivity || []).map((activity, i) => {
                            const actionColors = {
                                PROFILE_SCAN: 'text-accent-400 bg-accent-500/10',
                                BULK_SCAN: 'text-primary-400 bg-primary-500/10',
                                PROFILE_BANNED: 'text-red-400 bg-red-500/10',
                                PROFILE_FLAGGED: 'text-amber-400 bg-amber-500/10',
                                PROFILE_WHITELISTED: 'text-emerald-400 bg-emerald-500/10',
                            };
                            const colorClass = actionColors[activity.action] || 'text-dark-400 bg-dark-700/30';

                            return (
                                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-dark-800/30 hover:bg-dark-800/50 transition-all">
                                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                                        <Activity size={16} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-dark-200">{activity.details}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-dark-500">{activity.userName}</span>
                                            <span className="text-xs text-dark-600">•</span>
                                            <span className="text-xs text-dark-500">
                                                {new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Alerts Panel */}
            <div className="glass-card-static animate-fade-in">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><AlertTriangle size={18} className="text-red-400" /> Real-Time Alerts</h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(isDemo ? demoAlerts : (stats.recentAlerts || demoAlerts)).slice(0, 6).map((alert, i) => (
                        <div key={i} className={`p-4 rounded-xl border transition-all ${alert.isRead ? 'bg-dark-800/20 border-dark-700/30' : 'bg-red-500/5 border-red-500/20 hover:border-red-500/40'
                            }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`w-2 h-2 rounded-full ${alert.isRead ? 'bg-dark-500' : 'bg-red-500 animate-pulse'}`} />
                                <span className="text-sm font-semibold text-dark-200">{alert.title}</span>
                            </div>
                            <p className="text-xs text-dark-400">{alert.message}</p>
                            <p className="text-xs text-dark-600 mt-2">{new Date(alert.createdAt).toLocaleString()}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
