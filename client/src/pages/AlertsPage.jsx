import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { demoAlerts } from '../data/demoData';
import { getAlerts, markAlertRead, markAllRead } from '../services/api';
import { Bell, BellOff, CheckCheck, AlertTriangle, InfoIcon, Shield, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AlertsPage() {
    const { isDemo } = useAuth();
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchAlerts() {
            try {
                if (isDemo) {
                    setAlerts(demoAlerts);
                } else {
                    const { data } = await getAlerts({});
                    setAlerts(data.data.alerts);
                }
            } catch {
                setAlerts(demoAlerts);
            }
            setLoading(false);
        }
        fetchAlerts();
    }, [isDemo]);

    const handleMarkRead = async (id) => {
        if (!isDemo) await markAlertRead(id);
        setAlerts(prev => prev.map(a => a._id === id ? { ...a, isRead: true } : a));
    };

    const handleMarkAllRead = async () => {
        if (!isDemo) await markAllRead();
        setAlerts(prev => prev.map(a => ({ ...a, isRead: true })));
        toast.success('All alerts marked as read');
    };

    const unreadCount = alerts.filter(a => !a.isRead).length;

    const severityConfig = {
        critical: { icon: AlertTriangle, color: 'text-red-400 bg-red-500/10 border-red-500/20' },
        high: { icon: Shield, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
        medium: { icon: InfoIcon, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
        low: { icon: Bell, color: 'text-dark-400 bg-dark-700/30 border-dark-600/30' },
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold flex items-center gap-3">
                        Alerts
                        {unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">{unreadCount}</span>
                        )}
                    </h1>
                    <p className="text-dark-400 mt-1">Alert history and real-time notifications</p>
                </div>
                {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} className="btn-secondary text-sm !py-2 flex items-center gap-2">
                        <CheckCheck size={16} /> Mark All Read
                    </button>
                )}
            </div>

            {loading ? (
                <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
            ) : alerts.length === 0 ? (
                <div className="glass-card-static flex flex-col items-center justify-center py-16">
                    <BellOff size={40} className="text-dark-600 mb-4" />
                    <h3 className="text-lg font-semibold text-dark-400">No Alerts</h3>
                    <p className="text-sm text-dark-500 mt-1">You're all caught up!</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {alerts.map((alert) => {
                        const config = severityConfig[alert.severity] || severityConfig.low;
                        const Icon = config.icon;
                        return (
                            <div key={alert._id}
                                onClick={() => !alert.isRead && handleMarkRead(alert._id)}
                                className={`glass-card group cursor-pointer animate-fade-in ${!alert.isRead ? 'border-l-4 border-l-red-500' : 'opacity-70'}`}>
                                <div className="flex items-start gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${config.color}`}>
                                        <Icon size={18} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold text-dark-200">{alert.title}</h3>
                                            {!alert.isRead && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                                        </div>
                                        <p className="text-sm text-dark-400">{alert.message}</p>
                                        <div className="flex items-center gap-3 mt-2">
                                            <span className="text-xs text-dark-500 flex items-center gap-1">
                                                <Clock size={12} /> {new Date(alert.createdAt).toLocaleString()}
                                            </span>
                                            {alert.riskScore && (
                                                <span className="text-xs font-mono text-dark-500">Score: {alert.riskScore}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
