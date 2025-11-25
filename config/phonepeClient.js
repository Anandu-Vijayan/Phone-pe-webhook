const { StandardCheckoutClient, Env } = require('pg-sdk-node');
const config = require('./env');
const logger = require('../utils/logger');

let phonepeClient = null;

/**
 * Get PhonePe SDK client instance
 * Singleton pattern to reuse the same client instance
 */
const getPhonePeClient = () => {
  try {
    // Return existing client if already initialized
    if (phonepeClient) {
      return phonepeClient;
    }

    // Skip if credentials are not configured
    if (!config.phonepe.clientId || !config.phonepe.clientSecret) {
      logger.warn('⚠️  PhonePe SDK client not configured (missing clientId or clientSecret)');
      return null;
    }

    // Determine environment (supports both PHONEPE_ENV and PHONEPE_ENVIRONMENT)
    const environment = config.phonepe.environment || 'SANDBOX';
    const env = environment === 'PRODUCTION' 
      ? Env.PRODUCTION 
      : Env.SANDBOX;

    // Get client version (convert string to number if needed)
    const clientVersion = parseInt(config.phonepe.clientVersion, 10) || 1;

    // Initialize PhonePe SDK client
    phonepeClient = StandardCheckoutClient.getInstance(
      config.phonepe.clientId,
      config.phonepe.clientSecret,
      clientVersion,
      env
    );

    logger.info('✅ PhonePe SDK client initialized', {
      environment: config.phonepe.environment,
      clientVersion,
    });

    return phonepeClient;
  } catch (error) {
    logger.error('❌ Error initializing PhonePe SDK client:', error);
    return null;
  }
};

module.exports = {
  getPhonePeClient,
};

