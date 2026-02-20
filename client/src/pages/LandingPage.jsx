import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Search, BarChart3, Zap, Users, Lock, ChevronRight, Eye, Bot, AlertTriangle, Bell } from 'lucide-react';

function AnimatedCounter({ end, duration = 2000, suffix = '' }) {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const [started, setStarted] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !started) setStarted(true);
        }, { threshold: 0.3 });
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [started]);

    useEffect(() => {
        if (!started) return;
        let startTime;
        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            setCount(Math.floor(progress * end));
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [started, end, duration]);

    return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-dark-950 overflow-hidden">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-dark-950/60 backdrop-blur-xl border-b border-dark-800/50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                            <Shield size={22} className="text-white" />
                        </div>
                        <span className="text-xl font-bold gradient-text">FakeGuard</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link to="/login" className="text-dark-300 hover:text-white transition-colors font-medium">Login</Link>
                        <Link to="/login" className="btn-primary text-sm !py-2 !px-5">Get Started</Link>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <section className="relative pt-32 pb-20 px-6">
                {/* Background glow */}
                <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-primary-500/10 via-accent-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
                <div className="absolute top-40 right-20 w-72 h-72 bg-primary-500/8 rounded-full blur-3xl animate-float pointer-events-none" />
                <div className="absolute top-60 left-20 w-60 h-60 bg-accent-500/8 rounded-full blur-3xl animate-float pointer-events-none" style={{ animationDelay: '3s' }} />

                <div className="max-w-5xl mx-auto text-center relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm font-medium mb-8 animate-fade-in">
                        <Zap size={14} /> AI-Powered Detection Engine
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight animate-slide-up">
                        Detect <span className="gradient-text">Fake Profiles</span><br />
                        Before They Cause Damage
                    </h1>

                    <p className="text-lg md:text-xl text-dark-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        Advanced AI-powered platform that analyzes social media profiles in real-time,
                        scoring risk factors and flagging suspicious accounts with 95%+ accuracy.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <Link to="/login" className="btn-primary text-lg !py-4 !px-10 flex items-center gap-2 shadow-glow">
                            Start Detecting <ChevronRight size={20} />
                        </Link>
                        <Link to="/login" className="btn-secondary text-lg !py-4 !px-10 flex items-center gap-2">
                            <Eye size={20} /> Try Demo
                        </Link>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto mt-20">
                        {[
                            { value: 2500000, suffix: '+', label: 'Profiles Scanned' },
                            { value: 95, suffix: '%', label: 'Detection Accuracy' },
                            { value: 45000, suffix: '+', label: 'Threats Blocked' },
                            { value: 500, suffix: '+', label: 'Active Teams' },
                        ].map((stat, i) => (
                            <div key={i} className="glass-card text-center animate-slide-up" style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
                                <p className="text-2xl md:text-3xl font-bold gradient-text">
                                    <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                                </p>
                                <p className="text-sm text-dark-400 mt-1">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How it Works */}
            <section className="py-20 px-6 relative">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">How It <span className="gradient-text">Works</span></h2>
                    <p className="text-dark-400 text-center mb-16 max-w-xl mx-auto">Three simple steps to protect your community from fake profiles</p>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: Search, title: 'Input Profile Data', desc: 'Enter a username or upload a CSV of profiles to analyze. Our system accepts data from any major social platform.', step: '01' },
                            { icon: Bot, title: 'AI Analysis', desc: 'Our ML engine analyzes 7+ risk factors including follower ratios, posting patterns, bio keywords, and engagement rates.', step: '02' },
                            { icon: BarChart3, title: 'Get Risk Report', desc: 'Receive a detailed risk score (0-100) with breakdown, flagged reasons, confidence level, and actionable recommendations.', step: '03' },
                        ].map((item, i) => (
                            <div key={i} className="glass-card group relative overflow-hidden animate-slide-up" style={{ animationDelay: `${i * 0.15}s` }}>
                                <div className="absolute top-4 right-4 text-6xl font-black text-dark-800/30 group-hover:text-primary-500/10 transition-colors">{item.step}</div>
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center mb-5 group-hover:shadow-glow transition-all">
                                    <item.icon size={26} className="text-primary-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                                <p className="text-dark-400 text-sm leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-20 px-6 bg-dark-900/30">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Powerful <span className="gradient-text">Features</span></h2>
                    <p className="text-dark-400 text-center mb-16 max-w-xl mx-auto">Everything you need to detect and manage fake profiles at scale</p>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { icon: Shield, title: 'Real-time Scanning', desc: 'Analyze profiles instantly with our AI engine' },
                            { icon: BarChart3, title: 'Rich Analytics', desc: 'Charts, heatmaps, and trend analysis dashboards' },
                            { icon: Users, title: 'Bulk Processing', desc: 'Upload CSV files to scan thousands at once' },
                            { icon: Bell, title: 'Live Alerts', desc: 'WebSocket-powered instant notifications' },
                            { icon: Lock, title: 'Role-Based Access', desc: 'Admin, Analyst, and Moderator roles with MFA' },
                            { icon: AlertTriangle, title: 'Risk Scoring', desc: '7-factor ML analysis with confidence rating' },
                        ].map((feature, i) => (
                            <div key={i} className="glass-card group animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                                <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center mb-4 group-hover:bg-primary-500/20 transition-all">
                                    <feature.icon size={22} className="text-primary-400" />
                                </div>
                                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                                <p className="text-dark-400 text-sm">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 px-6">
                <div className="max-w-3xl mx-auto text-center glass-card relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 via-transparent to-accent-500/10 pointer-events-none" />
                    <h2 className="text-3xl md:text-4xl font-bold mb-4 relative z-10">Ready to <span className="gradient-text">Get Started</span>?</h2>
                    <p className="text-dark-400 mb-8 relative z-10">Try our demo mode with sample data — no signup required.</p>
                    <Link to="/login" className="btn-primary text-lg !py-4 !px-10 inline-flex items-center gap-2 relative z-10">
                        Launch Dashboard <ChevronRight size={20} />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-dark-800/50 py-8 px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Shield size={18} className="text-primary-400" />
                        <span className="font-semibold gradient-text">FakeGuard</span>
                    </div>
                    <p className="text-dark-500 text-sm">© 2025 FakeGuard. AI-Powered Fake Profile Detection.</p>
                </div>
            </footer>
        </div>
    );
}
