const jwt = require('jsonwebtoken');
const env = require('../config/env');

const generateToken = (userId, email, role) => {
    return jwt.sign(
        { id: userId, email, role },
        env.JWT.secret,
        { expiresIn: env.JWT.expiresIn }
    );
};

const generateAppUserToken = (user) => {
    return jwt.sign(
        { id: user.id, name: user.name, type: 'app_user' },
        env.JWT.secret,
        { expiresIn: env.JWT.expiresIn }
    );
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, env.JWT.secret);
    } catch (error) {
        return null;
    }
};

const verifyTokenSafe = (token) => {
    try {
        const decoded = jwt.verify(token, env.JWT.secret);
        return { valid: true, decoded };
    } catch (error) {
        return {
            valid: false,
            expired: error.name === 'TokenExpiredError',
            error: error.message
        };
    }
};

const generateResetToken = (userId, email) => {
    return jwt.sign(
        { id: userId, email, purpose: 'password_reset' },
        env.JWT.secret,
        { expiresIn: '15m' }
    );
};

const verifyResetToken = (token) => {
    try {
        const decoded = jwt.verify(token, env.JWT.secret);
        if (decoded && decoded.purpose === 'password_reset') {
            return decoded;
        }
        return null;
    } catch (error) {
        return null;
    }
};

module.exports = {
    generateToken,
    generateAppUserToken,
    verifyToken,
    verifyTokenSafe,
    generateResetToken,
    verifyResetToken
};