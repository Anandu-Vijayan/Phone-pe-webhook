const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const config = require('../config/env');

// Security headers
const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
});

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    if (config.cors.origin === '*' || !origin) {
      callback(null, true);
    } else {
      const allowedOrigins = config.cors.origin.split(',');
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials: config.cors.credentials,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With',
    'X-VERIFY',
    'x-verify',
    'X-Verify',
    'ngrok-skip-browser-warning',
    'ngrok-skip-browser-warning',
  ],
  exposedHeaders: ['X-VERIFY'],
};

// Custom key generator for rate limiting with trust proxy
// Extracts real client IP from X-Forwarded-For header (from ngrok/proxy)
const keyGenerator = (req) => {
  // Get IP from request (Express sets this from X-Forwarded-For when trust proxy is enabled)
  const ip = req.ip || 
             req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
             req.connection?.remoteAddress ||
             req.socket?.remoteAddress ||
             'unknown';
  return ip;
};

// Rate limiting for webhook endpoint
const webhookRateLimit = rateLimit({
  windowMs: config.security.rateLimitWindowMs,
  max: config.security.rateLimitMax,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: keyGenerator,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/' && req.method === 'GET';
  },
});

// General API rate limiting
const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: keyGenerator,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/' && req.method === 'GET';
  },
});

module.exports = {
  securityHeaders,
  corsOptions,
  webhookRateLimit,
  apiRateLimit,
};

