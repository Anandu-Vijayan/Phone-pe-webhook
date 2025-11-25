const crypto = require('crypto');
const config = require('../config/env');
const logger = require('../utils/logger');
const { getPhonePeClient } = require('../config/phonepeClient');

/**
 * Verify PhonePe webhook using PhonePe SDK (Recommended)
 * Uses PhonePe's official SDK for callback validation
 */
const verifyPhonePeSDK = (req, res, next) => {
  try {
    const client = getPhonePeClient();

    // Skip SDK validation if client is not configured
    if (!client) {
      logger.warn('⚠️  PhonePe SDK validation skipped (SDK not configured)');
      return next();
    }

    // Get authorization header (PhonePe sends this in response headers)
    // Could be in 'x-verify', 'authorization', or 'x-phonepe-authorization'
    const authorizationHeaderData = 
      req.headers['x-phonepe-authorization'] ||
      req.headers['x-verify'] ||
      req.headers['authorization']?.replace('Basic ', '') ||
      req.headers['X-VERIFY'] ||
      req.headers['X-PhonePe-Authorization'];

    if (!authorizationHeaderData) {
      logger.warn('⚠️  Missing authorization header in PhonePe webhook request');
      return res.status(401).json({
        success: false,
        message: 'Missing authorization header',
      });
    }

    // Get callback body as string
    const phonepeS2SCallbackResponseBodyString = JSON.stringify(req.body);

    // Get configured username and password (Basic Auth credentials)
    const usernameConfigured = config.webhook.auth.username;
    const passwordConfigured = config.webhook.auth.password;

    // Validate callback using PhonePe SDK
    const callbackResponse = client.validateCallback(
      usernameConfigured,
      passwordConfigured,
      authorizationHeaderData,
      phonepeS2SCallbackResponseBodyString
    );

    // Attach validated callback response to request for use in controller
    req.phonepeCallback = {
      orderId: callbackResponse.payload?.orderId,
      state: callbackResponse.payload?.state,
      type: callbackResponse.type,
      payload: callbackResponse.payload,
    };

    logger.info('✅ PhonePe SDK callback validated successfully', {
      orderId: req.phonepeCallback.orderId,
      state: req.phonepeCallback.state,
      type: req.phonepeCallback.type,
    });

    next();
  } catch (error) {
    logger.error('❌ PhonePe SDK validation failed:', error);
    return res.status(401).json({
      success: false,
      message: 'Invalid callback - validation failed',
      error: error.message,
    });
  }
};

/**
 * Verify PhonePe webhook signature (Legacy method)
 * PhonePe sends X-VERIFY header with SHA256 hash
 * This is kept as fallback if SDK is not available
 */
const verifyPhonePeSignature = (req, res, next) => {
  try {
    // Skip verification if no secret is configured (for development)
    if (!config.phonepe.saltKey || config.nodeEnv === 'development') {
      logger.warn('⚠️  Webhook signature verification skipped (development mode or no salt key)');
      return next();
    }

    // Handle case-insensitive header lookup
    const signature = req.headers['x-verify'] || req.headers['X-VERIFY'] || req.headers['X-Verify'];
    const payload = JSON.stringify(req.body);

    if (!signature) {
      logger.warn('⚠️  Missing X-VERIFY header in webhook request');
      return res.status(401).json({
        success: false,
        message: 'Missing signature header',
      });
    }

    // Generate expected signature
    // PhonePe uses: SHA256(payload + saltKey)
    const expectedSignature = crypto
      .createHash('sha256')
      .update(payload + config.phonepe.saltKey)
      .digest('hex');

    // Compare signatures using constant-time comparison
    const isValid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );

    if (!isValid) {
      logger.error('❌ Invalid webhook signature');
      return res.status(401).json({
        success: false,
        message: 'Invalid signature',
      });
    }

    logger.info('✅ Webhook signature verified');
    next();
  } catch (error) {
    logger.error('Error verifying webhook signature:', error);
    return res.status(500).json({
      success: false,
      message: 'Error verifying signature',
    });
  }
};

module.exports = {
  verifyPhonePeSDK,
  verifyPhonePeSignature,
};

