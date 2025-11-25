const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');
const { verifyPhonePeSDK, verifyPhonePeSignature } = require('../middleware/webhookAuth');
const { validateWebhookPayload } = require('../middleware/validator');
const { webhookRateLimit } = require('../middleware/security');
const { webhookBasicAuth } = require('../middleware/basicAuth');

// Webhook endpoint with basic auth, rate limiting, validation, and PhonePe SDK verification
// Note: Uses PhonePe SDK for validation (falls back to signature verification if SDK not configured)
router.post(
  '/',
  webhookBasicAuth, // Basic authentication first
  webhookRateLimit,
  validateWebhookPayload,
  verifyPhonePeSDK, // PhonePe SDK validation (recommended)
  verifyPhonePeSignature, // Fallback to signature verification if SDK not available
  webhookController.processWebhook
);

// OPTIONS handler for CORS preflight
router.options('/', (req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, X-VERIFY, ngrok-skip-browser-warning, Authorization');
  res.sendStatus(200);
});

// Handle GET requests to /webhook (webhook is POST only)
router.get('/', (req, res) => {
  res.status(405).json({
    success: false,
    message: 'Method not allowed. Webhook endpoint only accepts POST requests.',
    hint: 'Use POST method to send webhook data',
  });
});

// Get all webhook data (with pagination)
router.get('/data', webhookController.getWebhookData);

// Get webhook by ID
router.get('/data/:id', webhookController.getWebhookById);

module.exports = router;

