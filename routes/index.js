const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');
const webhookRoutes = require('./webhookRoutes');
const { apiRateLimit } = require('../middleware/security');

// Health check endpoint
router.get('/', healthController.healthCheck);

// Webhook routes
router.use('/webhook', webhookRoutes);

module.exports = router;

