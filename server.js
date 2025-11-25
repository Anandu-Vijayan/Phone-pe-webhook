const express = require('express');
const compression = require('compression');
const morgan = require('morgan');
const config = require('./config/env');
const connectDB = require('./config/database');
const logger = require('./utils/logger');
const routes = require('./routes');
const { securityHeaders, corsOptions, apiRateLimit } = require('./middleware/security');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const ngrokHandler = require('./middleware/ngrokHandler');

// Initialize Express app
const app = express();

// Trust proxy (important for ngrok and reverse proxies)
// Set to 1 to trust first proxy (ngrok), which is safer than 'true'
app.set('trust proxy', 1);

// Connect to MongoDB
connectDB();

// Ngrok handler (must be before other middleware)
app.use(ngrokHandler);

// Security Middleware
app.use(securityHeaders);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(compression());

// CORS
app.use(require('cors')(corsOptions));

// Logging
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }));
}

// Rate limiting for all routes
app.use(apiRateLimit);

// Routes
app.use('/api', routes);
app.use('/', routes); // Also support root routes

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server is running on port ${PORT}`);
  logger.info(`📡 Webhook endpoint: http://localhost:${PORT}/webhook`);
  logger.info(`🌍 Environment: ${config.nodeEnv}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

module.exports = app;
