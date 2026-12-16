// backend/middleware/errorMiddleware.js

const AppError = require('../utils/AppError');
const env = require('../config/env');

// Handle specific error types
const handleDuplicateKeyError = (err) => {
    const field = Object.keys(err.keyPattern)[0];
    const value = err.keyValue[field];
    return new AppError(`Duplicate value for ${field}: ${value}. Please use another value.`, 409);
};

const handleValidationError = (err) => {
    const errors = Object.values(err.errors).map(el => el.message);
    const message = `Validation error: ${errors.join('. ')}`;
    return new AppError(message, 400);
};

const handleCastError = (err) => {
    return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
};

// Main error handler
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    console.error('Error:', {
        statusCode: err.statusCode || 500,
        message: err.message,
        stack: env.IS_DEV ? err.stack : undefined,
        timestamp: new Date().toISOString()
    });

    // Handle specific errors
    if (err.code === 11000) {
        error = handleDuplicateKeyError(err);
    }

    if (err.name === 'ValidationError') {
        error = handleValidationError(err);
    }

    if (err.name === 'CastError') {
        error = handleCastError(err);
    }

    // Default error response
    res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal Server Error',
        ...(env.IS_DEV && {
            stack: err.stack,
            details: err
        })
    });
};

module.exports = errorHandler;