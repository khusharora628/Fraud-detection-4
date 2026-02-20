const jwt = require('jsonwebtoken');

const auth = (roles = []) => {
    return (req, res, next) => {
        try {
            const token = req.header('Authorization')?.replace('Bearer ', '');
            if (!token) {
                return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded;

            if (roles.length && !roles.includes(decoded.role)) {
                return res.status(403).json({ success: false, message: 'Access denied. Insufficient permissions.' });
            }

            next();
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ success: false, message: 'Token expired.', code: 'TOKEN_EXPIRED' });
            }
            res.status(401).json({ success: false, message: 'Invalid token.' });
        }
    };
};

module.exports = auth;
