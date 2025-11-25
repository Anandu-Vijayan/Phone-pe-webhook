const { body, validationResult } = require('express-validator');

// Validation result handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }
  next();
};

// Webhook payload validation - lenient for PhonePe webhooks
const validateWebhookPayload = [
  // Allow any payload structure from PhonePe
  body('*').optional(),
  handleValidationErrors,
];

module.exports = {
  validateWebhookPayload,
  handleValidationErrors,
};

