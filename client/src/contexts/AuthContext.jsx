import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// Demo user for when backend is unavailable
const DEMO_USER = {
    _id: 'demo_admin',
    email: 'admin@fpd.com',
    name: 'Sarah Chen',
    role: 'admin',
    avatar: ''
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isDemo, setIsDemo] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('fpd_token');
        const savedUser = localStorage.getItem('fpd_user');
        if (token && savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch {
                localStorage.clear();
            }
        }
        setLoading(false);
    }, []);

    const loginUser = async (email, password) => {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (data.success && !data.mfaRequired) {
                localStorage.setItem('fpd_token', data.data.token);
                localStorage.setItem('fpd_refresh_token', data.data.refreshToken);
                localStorage.setItem('fpd_user', JSON.stringify(data.data.user));
                setUser(data.data.user);
                setIsDemo(false);
                return { success: true };
            } else if (data.mfaRequired) {
                return { success: true, mfaRequired: true, userId: data.userId, otp: data.otp };
            }
            return { success: false, message: data.message };
        } catch (error) {
            // Fallback to demo mode
            return loginDemo(email);
        }
    };

    const loginDemo = (email) => {
        const roles = {
            'admin@fpd.com': { ...DEMO_USER },
            'analyst@fpd.com': { ...DEMO_USER, _id: 'demo_analyst', email: 'analyst@fpd.com', name: 'James Miller', role: 'analyst' },
            'moderator@fpd.com': { ...DEMO_USER, _id: 'demo_mod', email: 'moderator@fpd.com', name: 'Alex Rivera', role: 'moderator' },
        };

        const demoUser = roles[email] || DEMO_USER;
        localStorage.setItem('fpd_token', 'demo_token');
        localStorage.setItem('fpd_user', JSON.stringify(demoUser));
        setUser(demoUser);
        setIsDemo(true);
        return { success: true };
    };

    const logout = () => {
        localStorage.removeItem('fpd_token');
        localStorage.removeItem('fpd_refresh_token');
        localStorage.removeItem('fpd_user');
        setUser(null);
        setIsDemo(false);
    };

    return (
        <AuthContext.Provider value={{ user, loading, isDemo, loginUser, loginDemo, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
