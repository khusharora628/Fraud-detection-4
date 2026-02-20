import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
    const [email, setEmail] = useState('admin@fpd.com');
    const [password, setPassword] = useState('admin123');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { loginUser, loginDemo } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const result = await loginUser(email, password);
        setLoading(false);

        if (result.success) {
            toast.success('Welcome back!');
            navigate('/dashboard');
        } else {
            setError(result.message || 'Login failed');
        }
    };

    const handleDemoLogin = (role) => {
        const emails = { admin: 'admin@fpd.com', analyst: 'analyst@fpd.com', moderator: 'moderator@fpd.com' };
        loginDemo(emails[role]);
        toast.success(`Logged in as ${role} (Demo Mode)`);
        navigate('/dashboard');
    };

    return (
        <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/8 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-500/8 rounded-full blur-3xl" />

            <div className="w-full max-w-md relative z-10 animate-slide-up">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 mb-4 shadow-glow">
                        <Shield size={32} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-bold">Welcome to <span className="gradient-text">FakeGuard</span></h1>
                    <p className="text-dark-400 mt-2">Sign in to access the detection platform</p>
                </div>

                {/* Login Form */}
                <div className="glass-card-static">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                                <AlertCircle size={16} /> {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-dark-300 mb-2">Email</label>
                            <div className="relative">
                                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500" />
                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                                    className="input-field !pl-12" placeholder="admin@fpd.com" required />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-dark-300 mb-2">Password</label>
                            <div className="relative">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500" />
                                <input type={showPassword ? 'text' : 'password'} value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="input-field !pl-12 !pr-12" placeholder="••••••••" required />
                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300">
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading}
                            className="btn-primary w-full flex items-center justify-center gap-2">
                            {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Sign In'}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-4 my-6">
                        <div className="flex-1 h-px bg-dark-700/50" />
                        <span className="text-dark-500 text-xs">DEMO QUICK LOGIN</span>
                        <div className="flex-1 h-px bg-dark-700/50" />
                    </div>

                    {/* Demo login buttons */}
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { role: 'admin', color: 'from-primary-600 to-primary-500' },
                            { role: 'analyst', color: 'from-accent-600 to-accent-500' },
                            { role: 'moderator', color: 'from-amber-600 to-amber-500' },
                        ].map(({ role, color }) => (
                            <button key={role} onClick={() => handleDemoLogin(role)}
                                className={`bg-gradient-to-r ${color} text-white text-sm font-medium py-2.5 rounded-xl transition-all hover:opacity-90 active:scale-95 capitalize`}>
                                {role}
                            </button>
                        ))}
                    </div>
                </div>

                <p className="text-center text-dark-500 text-sm mt-6">
                    Demo credentials: admin@fpd.com / admin123
                </p>
            </div>
        </div>
    );
}
