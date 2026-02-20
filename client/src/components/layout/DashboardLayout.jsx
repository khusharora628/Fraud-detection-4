import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    LayoutDashboard, Search, Users, Upload, Bell, Settings, LogOut,
    ChevronLeft, ChevronRight, Shield, Activity, GitCompare, Menu, X
} from 'lucide-react';

const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/scan', icon: Search, label: 'Scan Profile' },
    { path: '/profiles', icon: Users, label: 'Profiles' },
    { path: '/bulk-scan', icon: Upload, label: 'Bulk Scan' },
    { path: '/compare', icon: GitCompare, label: 'Compare' },
    { path: '/alerts', icon: Bell, label: 'Alerts' },
    { path: '/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout({ children }) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const { user, logout } = useAuth();
    const location = useLocation();

    const roleBadge = { admin: 'bg-primary-500/20 text-primary-400', analyst: 'bg-accent-500/20 text-accent-400', moderator: 'bg-amber-500/20 text-amber-400' };

    return (
        <div className="min-h-screen bg-dark-950 flex">
            {/* Mobile overlay */}
            {mobileOpen && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}

            {/* Sidebar */}
            <aside className={`fixed lg:sticky top-0 left-0 h-screen z-50 transition-all duration-300 flex flex-col
        ${collapsed ? 'w-20' : 'w-64'} ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        bg-dark-900/80 backdrop-blur-xl border-r border-dark-700/50`}>

                {/* Logo */}
                <div className="flex items-center gap-3 px-5 py-5 border-b border-dark-700/50">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                        <Shield size={22} className="text-white" />
                    </div>
                    {!collapsed && <span className="text-lg font-bold gradient-text">FakeGuard</span>}
                </div>

                {/* Nav */}
                <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
                    {navItems.map(({ path, icon: Icon, label }) => (
                        <NavLink
                            key={path}
                            to={path}
                            onClick={() => setMobileOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group
                ${isActive ? 'bg-primary-500/15 text-primary-400 border border-primary-500/30' : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800/60 border border-transparent'}`
                            }
                        >
                            <Icon size={20} className="flex-shrink-0" />
                            {!collapsed && <span className="text-sm font-medium">{label}</span>}
                        </NavLink>
                    ))}
                </nav>

                {/* User + Collapse */}
                <div className="border-t border-dark-700/50 p-3 space-y-2">
                    {!collapsed && (
                        <div className="flex items-center gap-3 px-3 py-2">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                {user?.name?.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-dark-200 truncate">{user?.name}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${roleBadge[user?.role] || roleBadge.analyst}`}>
                                    {user?.role}
                                </span>
                            </div>
                        </div>
                    )}
                    <button onClick={logout}
                        className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-dark-400 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm">
                        <LogOut size={18} />{!collapsed && 'Logout'}
                    </button>
                    <button onClick={() => setCollapsed(!collapsed)}
                        className="hidden lg:flex items-center gap-3 w-full px-3 py-2 rounded-xl text-dark-500 hover:text-dark-300 hover:bg-dark-800/60 transition-all text-sm">
                        {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /> <span>Collapse</span></>}
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col min-h-screen">
                {/* Top bar - mobile */}
                <header className="lg:hidden sticky top-0 z-30 bg-dark-900/80 backdrop-blur-xl border-b border-dark-700/50 px-4 py-3 flex items-center justify-between">
                    <button onClick={() => setMobileOpen(true)} className="text-dark-300 hover:text-white">
                        <Menu size={24} />
                    </button>
                    <div className="flex items-center gap-2">
                        <Shield size={20} className="text-primary-400" />
                        <span className="font-bold gradient-text">FakeGuard</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-xs font-bold">
                        {user?.name?.charAt(0)}
                    </div>
                </header>

                <main className="flex-1 p-4 lg:p-8 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
