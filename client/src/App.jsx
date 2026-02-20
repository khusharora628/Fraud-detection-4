import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import DashboardLayout from './components/layout/DashboardLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProfileScanPage from './pages/ProfileScanPage';
import ProfileListPage from './pages/ProfileListPage';
import ProfileDetailPage from './pages/ProfileDetailPage';
import BulkScanPage from './pages/BulkScanPage';
import AlertsPage from './pages/AlertsPage';
import SettingsPage from './pages/SettingsPage';
import ComparePage from './pages/ComparePage';
import NotFoundPage from './pages/NotFoundPage';

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="min-h-screen bg-dark-950 flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;
    if (!user) return <Navigate to="/login" />;
    return children;
}

function AppRoutes() {
    const { user } = useAuth();
    return (
        <Routes>
            <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout><DashboardPage /></DashboardLayout></ProtectedRoute>} />
            <Route path="/scan" element={<ProtectedRoute><DashboardLayout><ProfileScanPage /></DashboardLayout></ProtectedRoute>} />
            <Route path="/profiles" element={<ProtectedRoute><DashboardLayout><ProfileListPage /></DashboardLayout></ProtectedRoute>} />
            <Route path="/profiles/:id" element={<ProtectedRoute><DashboardLayout><ProfileDetailPage /></DashboardLayout></ProtectedRoute>} />
            <Route path="/bulk-scan" element={<ProtectedRoute><DashboardLayout><BulkScanPage /></DashboardLayout></ProtectedRoute>} />
            <Route path="/alerts" element={<ProtectedRoute><DashboardLayout><AlertsPage /></DashboardLayout></ProtectedRoute>} />
            <Route path="/compare" element={<ProtectedRoute><DashboardLayout><ComparePage /></DashboardLayout></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><DashboardLayout><SettingsPage /></DashboardLayout></ProtectedRoute>} />
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(100,116,139,0.3)' },
                        success: { iconTheme: { primary: '#10b981', secondary: '#1e293b' } },
                        error: { iconTheme: { primary: '#ef4444', secondary: '#1e293b' } },
                    }}
                />
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}
