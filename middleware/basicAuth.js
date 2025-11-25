const logger = require('../utils/logger');
const config = require('../config/env');

/**
 * Basic Authentication middleware for webhook endpoint
 * Note: PhonePe may not send Basic Auth - SDK validation provides security
 */
const webhookBasicAuth = (req, res, next) => {
  try {
    // Get credentials from config
    const username = config.webhook.auth.username;
    const password = config.webhook.auth.password;

    // Skip auth if credentials are not configured
    if (!username || !password) {
      logger.warn('⚠️  Webhook basic auth skipped (credentials not configured)');
      return next();
    }

    // Skip Basic Auth in development mode (PhonePe SDK validation will handle security)
    if (config.nodeEnv === 'development') {
      logger.info('ℹ️  Basic auth skipped in development mode (PhonePe SDK validation active)');
      return next();
    }

    // Skip Basic Auth if PhonePe SDK is configured (SDK validation provides security)
    if (config.phonepe.clientId && config.phonepe.clientSecret) {
      logger.info('ℹ️  Basic auth skipped (PhonePe SDK validation will handle authentication)');
      return next();
    }

    // Get Authorization header
    const authHeader = req.headers.authorization;

    // If no auth header, log warning but allow in development
    if (!authHeader || !authHeader.startsWith('Basic ')) {
      if (config.nodeEnv === 'development') {
        logger.warn('⚠️  Missing Authorization header (allowed in development mode)');
        return next();
      }
      
      logger.warn('⚠️  Missing or invalid Authorization header');
      res.setHeader('WWW-Authenticate', 'Basic realm="Webhook API"');
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // Decode Basic Auth credentials
    const base64Credentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
    const [providedUsername, providedPassword] = credentials.split(':');

    // Verify credentials
    if (providedUsername === username && providedPassword === password) {
      logger.info('✅ Webhook basic authentication successful', {
        username: providedUsername,
        ip: req.ip,
      });
      return next();
    }

    // Invalid credentials
    logger.warn('❌ Invalid webhook credentials', {
      username: providedUsername,
      ip: req.ip,
    });
    res.setHeader('WWW-Authenticate', 'Basic realm="Webhook API"');
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials',
    });

  } catch (error) {
    logger.error('Error in basic authentication:', error);
    res.setHeader('WWW-Authenticate', 'Basic realm="Webhook API"');
    return res.status(401).json({
      success: false,
      message: 'Authentication error',
    });
  }
};

module.exports = {
  webhookBasicAuth,
};

