const WebhookData = require('../models/WebhookData');
const logger = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');
const { extractAmount } = require('../utils/amountConverter');

/**
 * Process and save PhonePe webhook
 */
const processWebhook = async (req, res, next) => {
  try {
    logger.info('📥 Received webhook from PhonePe', {
      ip: req.ip,
      userAgent: req.get('user-agent'),
      host: req.headers.host,
      contentType: req.headers['content-type'],
      bodySize: JSON.stringify(req.body).length,
      isNgrok: req.isNgrok || false,
    });

    // Handle empty body gracefully
    if (!req.body || Object.keys(req.body).length === 0) {
      logger.warn('⚠️  Received webhook with empty body');
      // Still save the request for debugging
      const webhookData = {
        payload: {},
        headers: req.headers,
        metadata: {
          ip: req.ip || req.connection.remoteAddress,
          timestamp: new Date(),
          source: 'phonepe',
          url: req.originalUrl,
          method: req.method,
          note: 'Empty body received',
        },
      };
      const savedData = await WebhookData.create(webhookData);
      return res.status(200).json({
        success: true,
        message: 'Webhook received (empty body)',
        id: savedData._id,
        timestamp: savedData.createdAt,
      });
    }

    // Extract validated PhonePe callback data (if SDK validation was used)
    const phonepeCallback = req.phonepeCallback || null;
    
    // Extract amount information (PhonePe sends amount in paise)
    const amountInfo = extractAmount(req.body);
    
    // Extract and sanitize webhook data
    const webhookData = {
      payload: req.body,
      headers: {
        'x-verify': req.headers['x-verify'] || req.headers['X-VERIFY'] || req.headers['X-Verify'],
        'x-phonepe-authorization': req.headers['x-phonepe-authorization'] || req.headers['X-PhonePe-Authorization'],
        'content-type': req.headers['content-type'] || req.headers['Content-Type'],
        'user-agent': req.headers['user-agent'] || req.headers['User-Agent'],
        'ngrok-skip-browser-warning': req.headers['ngrok-skip-browser-warning'],
      },
      metadata: {
        ip: req.ip || req.connection.remoteAddress,
        timestamp: new Date(),
        source: 'phonepe',
        url: req.originalUrl,
        method: req.method,
        isNgrok: req.isNgrok || false,
        // Payment amount information (converted from paise to rupees)
        payment: {
          amountInPaise: amountInfo.amountInPaise,
          amountInRupees: amountInfo.amountInRupees,
          formattedAmount: amountInfo.formattedAmount,
          // Extract other payment details
          orderId: req.body?.orderId || req.body?.payload?.orderId || phonepeCallback?.orderId,
          merchantOrderId: req.body?.merchantOrderId || req.body?.payload?.merchantOrderId,
          state: req.body?.state || req.body?.payload?.state || phonepeCallback?.state,
          merchantId: req.body?.merchantId || req.body?.payload?.merchantId,
        },
        // Add validated PhonePe callback data if available
        ...(phonepeCallback && {
          validatedCallback: {
            orderId: phonepeCallback.orderId,
            state: phonepeCallback.state,
            type: phonepeCallback.type,
          },
        }),
      },
    };

    // Save to MongoDB
    const savedData = await WebhookData.create(webhookData);
    
    logger.info('✅ Webhook data saved to MongoDB', {
      id: savedData._id,
      timestamp: savedData.createdAt,
      orderId: phonepeCallback?.orderId || webhookData.metadata.payment.orderId,
      state: phonepeCallback?.state || webhookData.metadata.payment.state,
      amount: webhookData.metadata.payment.formattedAmount,
      amountInPaise: webhookData.metadata.payment.amountInPaise,
    });

    // Send acknowledgment to PhonePe
    res.status(200).json({
      success: true,
      message: 'Webhook received and processed successfully',
      id: savedData._id,
      timestamp: savedData.createdAt,
      payment: {
        orderId: phonepeCallback?.orderId || webhookData.metadata.payment.orderId,
        state: phonepeCallback?.state || webhookData.metadata.payment.state,
        amount: webhookData.metadata.payment.formattedAmount,
        amountInPaise: webhookData.metadata.payment.amountInPaise,
        amountInRupees: webhookData.metadata.payment.amountInRupees,
      },
    });

  } catch (error) {
    logger.error('❌ Error processing webhook:', error);
    next(error);
  }
};

/**
 * Get webhook data with pagination
 */
const getWebhookData = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
      throw new AppError('Invalid pagination parameters', 400);
    }

    const [data, total] = await Promise.all([
      WebhookData.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean(),
      WebhookData.countDocuments(),
    ]);

    res.json({
      success: true,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      data,
    });

  } catch (error) {
    logger.error('❌ Error fetching webhook data:', error);
    next(error);
  }
};

/**
 * Get webhook by ID
 */
const getWebhookById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const webhook = await WebhookData.findById(id).select('-__v').lean();

    if (!webhook) {
      throw new AppError('Webhook not found', 404);
    }

    res.json({
      success: true,
      data: webhook,
    });

  } catch (error) {
    logger.error('❌ Error fetching webhook by ID:', error);
    next(error);
  }
};

module.exports = {
  processWebhook,
  getWebhookData,
  getWebhookById,
};

