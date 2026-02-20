import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Settings as SettingsIcon, Users, Bell, Shield, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
    const { user, isDemo } = useAuth();
    const [activeTab, setActiveTab] = useState('thresholds');
    const [settings, setSettings] = useState({
        riskThresholds: { low: 40, high: 70 },
        alertPreferences: { emailNotifications: true, highRiskAlerts: true, bulkScanAlerts: true, dailyDigest: false },
        autoFlagHighRisk: true,
        retentionDays: 90
    });
    const [teamMembers] = useState([
        { _id: '1', name: 'Sarah Chen', email: 'admin@fpd.com', role: 'admin', isActive: true, lastLogin: new Date().toISOString() },
        { _id: '2', name: 'James Miller', email: 'analyst@fpd.com', role: 'analyst', isActive: true, lastLogin: new Date(Date.now() - 3600000).toISOString() },
        { _id: '3', name: 'Alex Rivera', email: 'moderator@fpd.com', role: 'moderator', isActive: true, lastLogin: new Date(Date.now() - 86400000).toISOString() },
    ]);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        await new Promise(r => setTimeout(r, 800));
        setSaving(false);
        toast.success('Settings saved!');
    };

    const tabs = [
        { id: 'thresholds', label: 'Risk Thresholds', icon: Shield },
        { id: 'alerts', label: 'Alert Preferences', icon: Bell },
        { id: 'team', label: 'Team Members', icon: Users },
    ];

    const roleBadge = {
        admin: 'bg-primary-500/20 text-primary-400 border-primary-500/30',
        analyst: 'bg-accent-500/20 text-accent-400 border-accent-500/30',
        moderator: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl lg:text-3xl font-bold">Settings</h1>
                <p className="text-dark-400 mt-1">Configure platform preferences and manage your team</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                {tabs.map(({ id, label, icon: Icon }) => (
                    <button key={id} onClick={() => setActiveTab(id)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap
              ${activeTab === id ? 'bg-primary-500/15 text-primary-400 border border-primary-500/30' : 'text-dark-400 hover:text-dark-200 border border-transparent hover:bg-dark-800/40'}`}>
                        <Icon size={16} /> {label}
                    </button>
                ))}
            </div>

            {/* Thresholds */}
            {activeTab === 'thresholds' && (
                <div className="glass-card-static max-w-2xl space-y-6">
                    <h3 className="text-lg font-semibold">Risk Score Thresholds</h3>
                    <p className="text-sm text-dark-400">Define the score boundaries for risk levels</p>

                    <div className="space-y-6">
                        <div>
                            <label className="flex justify-between text-sm mb-2">
                                <span className="text-dark-300">Low → Medium Threshold</span>
                                <span className="font-mono text-amber-400">{settings.riskThresholds.low}</span>
                            </label>
                            <input type="range" min="10" max="60" value={settings.riskThresholds.low}
                                onChange={(e) => setSettings(s => ({ ...s, riskThresholds: { ...s.riskThresholds, low: parseInt(e.target.value) } }))}
                                className="w-full h-2 rounded-full bg-dark-700 appearance-none cursor-pointer accent-amber-500" />
                            <div className="flex justify-between text-xs text-dark-600 mt-1"><span>10</span><span>60</span></div>
                        </div>

                        <div>
                            <label className="flex justify-between text-sm mb-2">
                                <span className="text-dark-300">Medium → High Threshold</span>
                                <span className="font-mono text-red-400">{settings.riskThresholds.high}</span>
                            </label>
                            <input type="range" min="50" max="90" value={settings.riskThresholds.high}
                                onChange={(e) => setSettings(s => ({ ...s, riskThresholds: { ...s.riskThresholds, high: parseInt(e.target.value) } }))}
                                className="w-full h-2 rounded-full bg-dark-700 appearance-none cursor-pointer accent-red-500" />
                            <div className="flex justify-between text-xs text-dark-600 mt-1"><span>50</span><span>90</span></div>
                        </div>

                        {/* Visual Preview */}
                        <div className="p-4 rounded-xl bg-dark-800/40">
                            <p className="text-xs text-dark-500 mb-3">Preview</p>
                            <div className="flex h-4 rounded-full overflow-hidden">
                                <div className="bg-emerald-500" style={{ width: `${settings.riskThresholds.low}%` }} />
                                <div className="bg-amber-500" style={{ width: `${settings.riskThresholds.high - settings.riskThresholds.low}%` }} />
                                <div className="bg-red-500" style={{ width: `${100 - settings.riskThresholds.high}%` }} />
                            </div>
                            <div className="flex justify-between text-xs text-dark-500 mt-2">
                                <span>Low (0–{settings.riskThresholds.low})</span>
                                <span>Medium ({settings.riskThresholds.low}–{settings.riskThresholds.high})</span>
                                <span>High ({settings.riskThresholds.high}–100)</span>
                            </div>
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-xl bg-dark-800/40">
                            <div>
                                <p className="text-sm font-medium text-dark-200">Auto-flag high risk profiles</p>
                                <p className="text-xs text-dark-500 mt-0.5">Automatically flag profiles scoring above the high threshold</p>
                            </div>
                            <button onClick={() => setSettings(s => ({ ...s, autoFlagHighRisk: !s.autoFlagHighRisk }))}
                                className={`w-12 h-6 rounded-full transition-all ${settings.autoFlagHighRisk ? 'bg-primary-500' : 'bg-dark-600'}`}>
                                <div className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform ${settings.autoFlagHighRisk ? 'translate-x-6' : 'translate-x-0.5'}`} />
                            </button>
                        </div>

                        <div>
                            <label className="block text-sm text-dark-300 mb-2">Data Retention (days)</label>
                            <input type="number" className="input-field !w-40" value={settings.retentionDays}
                                onChange={(e) => setSettings(s => ({ ...s, retentionDays: parseInt(e.target.value) || 90 }))} />
                        </div>
                    </div>

                    <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Changes
                    </button>
                </div>
            )}

            {/* Alerts */}
            {activeTab === 'alerts' && (
                <div className="glass-card-static max-w-2xl space-y-4">
                    <h3 className="text-lg font-semibold">Alert Preferences</h3>
                    {Object.entries(settings.alertPreferences).map(([key, value]) => {
                        const labels = {
                            emailNotifications: { title: 'Email Notifications', desc: 'Receive email alerts for important events' },
                            highRiskAlerts: { title: 'High Risk Alerts', desc: 'Get notified when a high-risk profile is detected' },
                            bulkScanAlerts: { title: 'Bulk Scan Alerts', desc: 'Notification when bulk scans complete' },
                            dailyDigest: { title: 'Daily Digest', desc: 'Receive a daily summary of activity' },
                        };
                        const info = labels[key] || { title: key, desc: '' };
                        return (
                            <div key={key} className="flex items-center justify-between p-4 rounded-xl bg-dark-800/40">
                                <div>
                                    <p className="text-sm font-medium text-dark-200">{info.title}</p>
                                    <p className="text-xs text-dark-500">{info.desc}</p>
                                </div>
                                <button onClick={() => setSettings(s => ({ ...s, alertPreferences: { ...s.alertPreferences, [key]: !value } }))}
                                    className={`w-12 h-6 rounded-full transition-all ${value ? 'bg-primary-500' : 'bg-dark-600'}`}>
                                    <div className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform ${value ? 'translate-x-6' : 'translate-x-0.5'}`} />
                                </button>
                            </div>
                        );
                    })}
                    <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Preferences
                    </button>
                </div>
            )}

            {/* Team */}
            {activeTab === 'team' && (
                <div className="glass-card-static">
                    <h3 className="text-lg font-semibold mb-4">Team Members</h3>
                    <div className="space-y-3">
                        {teamMembers.map((member) => (
                            <div key={member._id} className="flex items-center gap-4 p-4 rounded-xl bg-dark-800/30 hover:bg-dark-800/50 transition-all">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                    {member.name.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-dark-200">{member.name}</p>
                                    <p className="text-sm text-dark-500">{member.email}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${roleBadge[member.role]}`}>
                                    {member.role}
                                </span>
                                <span className={`w-2 h-2 rounded-full ${member.isActive ? 'bg-emerald-500' : 'bg-dark-500'}`} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
