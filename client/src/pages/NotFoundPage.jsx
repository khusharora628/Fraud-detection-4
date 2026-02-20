import { Link } from 'react-router-dom';
import { Ghost, Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
    return (
        <div className="min-h-screen bg-dark-950 flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary-500/5 rounded-full blur-3xl" />

            <div className="text-center relative z-10 animate-slide-up">
                <div className="relative inline-block mb-8">
                    <Ghost size={80} className="text-primary-500/30 animate-float" />
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary-500/20 animate-ping" />
                </div>

                <h1 className="text-8xl font-black gradient-text mb-4">404</h1>
                <h2 className="text-2xl font-bold text-dark-200 mb-2">Page Not Found</h2>
                <p className="text-dark-400 max-w-md mx-auto mb-8">
                    Looks like this page has been flagged and removed by our detection system.
                    Or perhaps it never existed.
                </p>

                <div className="flex items-center justify-center gap-4">
                    <Link to="/" className="btn-primary flex items-center gap-2">
                        <Home size={18} /> Go Home
                    </Link>
                    <Link to="/dashboard" className="btn-secondary flex items-center gap-2">
                        <ArrowLeft size={18} /> Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
