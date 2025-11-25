# PhonePe Webhook Integration - Production Ready

A production-ready Node.js project for handling PhonePe webhook notifications with MongoDB storage, comprehensive security, error handling, and logging.

## 🚀 Features

- ✅ **Production-Ready Architecture** - Clean, modular, and scalable code structure
- ✅ **Security** - Helmet, CORS, rate limiting, webhook signature verification, Basic Auth
- ✅ **Error Handling** - Comprehensive error handling with custom error classes
- ✅ **Logging** - Winston logger with file and console transports
- ✅ **Validation** - Input validation using express-validator
- ✅ **MongoDB Integration** - Optimized with indexes and connection pooling
- ✅ **Health Checks** - System health monitoring endpoint
- ✅ **Graceful Shutdown** - Proper cleanup on termination signals

## 📖 How Webhooks Work

For a complete explanation of how the webhook system works, see **[WEBHOOK_EXPLANATION.md](./WEBHOOK_EXPLANATION.md)** - This document explains:
- Complete flow from PhonePe to MongoDB
- Step-by-step process
- Security layers
- Data storage structure
- Example scenarios

## 🔐 PhonePe SDK Integration

This project uses **PhonePe's official SDK** (`pg-sdk-node`) for webhook validation. See **[PHONEPE_SDK_SETUP.md](./PHONEPE_SDK_SETUP.md)** for:
- SDK configuration
- Credentials setup
- Validation process
- Testing instructions

## 💾 Automatic Data Saving

**YES! All payment data is automatically saved to MongoDB!** 

When any payment happens through PhonePe gateway:
- ✅ PhonePe automatically sends webhook to your server
- ✅ Server automatically validates and processes
- ✅ All payment details automatically saved to MongoDB
- ✅ Amount automatically converted from paise to rupees
- ✅ No manual intervention needed!

See **[AUTOMATIC_DATA_SAVE.md](./AUTOMATIC_DATA_SAVE.md)** for complete details on:
- What data gets saved
- How to view saved data
- Payment state handling
- Use cases and examples

## 💰 Amount Format

**Important:** PhonePe sends amounts in **PAISE** (not rupees)!

- **10000 paise = ₹100**
- System automatically converts and stores both values
- See **[AMOUNT_CONVERSION.md](./AMOUNT_CONVERSION.md)** for details

**Example:**
- Payment: ₹100
- PhonePe sends: `10000` (paise)
- Database stores: `amountInPaise: 10000`, `amountInRupees: 100`, `formattedAmount: "₹100.00"`

## 📁 Project Structure

```
├── config/
│   ├── database.js          # MongoDB connection configuration
│   └── env.js               # Environment variables validation
├── controllers/
│   ├── healthController.js  # Health check controller
│   └── webhookController.js # Webhook processing controller
├── middleware/
│   ├── errorHandler.js      # Global error handling
│   ├── security.js          # Security middleware (helmet, CORS, rate limiting)
│   ├── validator.js         # Input validation
│   └── webhookAuth.js       # PhonePe webhook signature verification
├── models/
│   └── WebhookData.js       # MongoDB schema for webhook data
├── routes/
│   ├── index.js             # Main routes
│   └── webhookRoutes.js     # Webhook-specific routes
├── utils/
│   └── logger.js            # Winston logger configuration
├── logs/                     # Log files directory
├── server.js                 # Main application entry point
├── .env                      # Environment variables (not in git)
├── .env.example              # Example environment variables
└── package.json              # Dependencies
```

## 📦 Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Configure environment variables:**
   - Copy `.env.example` to `.env`
   - **Required:** Update `MONGODB_URI` with your MongoDB connection string
   - **Optional:** Add PhonePe credentials only if you have them
     ```env
     MONGODB_URI=mongodb://localhost:27017/phonepe_webhook
     # PhonePe credentials are optional - add only if you have them
     ```

3. **Start the server:**
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment (development/production) | No | `development` |
| `PORT` | Server port | No | `3000` |
| `MONGODB_URI` | MongoDB connection string | **Yes** | - |
| `PORT` | Server port | No | `3000` |
| `NODE_ENV` | Environment (development/production) | No | `development` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in milliseconds | No | `900000` (15 min) |
| `RATE_LIMIT_MAX` | Max requests per window | No | `100` |
| `WEBHOOK_USERNAME` | Basic Auth username for webhook | No | `phonepe_webhook` |
| `WEBHOOK_PASSWORD` | Basic Auth password for webhook | No | `webhookpass123` |
| `CORS_ORIGIN` | Allowed CORS origins | No | `*` |
| `PHONEPE_CLIENT_ID` | PhonePe SDK Client ID (optional) | No | - |
| `PHONEPE_CLIENT_SECRET` | PhonePe SDK Client Secret (optional) | No | - |
| `PHONEPE_CLIENT_VERSION` | PhonePe SDK Client Version (optional) | No | `1` |
| `PHONEPE_ENV` | PhonePe Environment: SANDBOX/PRODUCTION (optional) | No | `SANDBOX` |
| `PHONEPE_MERCHANT_ID` | PhonePe merchant ID (optional, legacy) | No | - |
| `PHONEPE_SALT_KEY` | PhonePe salt key (optional, legacy) | No | - |
| `PHONEPE_SALT_INDEX` | PhonePe salt index (optional, legacy) | No | `1` |
| `WEBHOOK_SECRET` | Additional webhook secret (optional) | No | - |

### MongoDB Connection

**Local MongoDB:**
```
MONGODB_URI=mongodb://localhost:27017/phonepe_webhook
```

**MongoDB Atlas (Cloud):**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/phonepe_webhook
```

## 🔌 API Endpoints

### Webhook Endpoint
- **POST** `/webhook` - Receives webhook notifications from PhonePe
  - **Basic Authentication Required:** Username: `phonepe_webhook`, Password: `webhookpass123`
  - Rate limited: 100 requests per 15 minutes
  - Validates webhook signature (if configured)
  - Validates request payload

### Data Retrieval
- **GET** `/webhook/data` - Get all webhook data with pagination
  - Query params: `page` (default: 1), `limit` (default: 50, max: 100)
  - Example: `/webhook/data?page=1&limit=20`

- **GET** `/webhook/data/:id` - Get specific webhook by ID

### Health Check
- **GET** `/` or `/api/` - Server health check
  - Returns server status, database connection, memory usage, uptime

## 🔒 Security Features

1. **Helmet** - Sets various HTTP headers for security
2. **CORS** - Configurable Cross-Origin Resource Sharing
3. **Rate Limiting** - Prevents abuse and DDoS attacks
4. **Webhook Signature Verification** - Verifies PhonePe webhook authenticity
5. **Input Validation** - Validates and sanitizes incoming data
6. **Error Handling** - Prevents information leakage in error messages

## 📝 Logging

Logs are stored in the `logs/` directory:
- `error.log` - Error level logs
- `combined.log` - All logs

Log levels: `error`, `warn`, `info`, `debug`

## 🧪 Testing

### Using Postman Collection

A complete Postman collection is included for easy testing:

1. **Import Collection:**
   - Import `PhonePe_Webhook.postman_collection.json` into Postman
   - Import `PhonePe_Webhook.postman_environment.json` for local environment

2. **Set Environment Variables:**
   - Update `base_url` to your server URL
   - Update `merchant_id` with your PhonePe merchant ID

3. **Run Requests:**
   - Health Check
   - Receive Webhook (with example payloads)
   - Get All Webhooks
   - Get Webhook by ID

See `POSTMAN_SETUP.md` for detailed setup instructions.

### Using cURL

You can also test the webhook endpoint using curl:

```bash
curl -X POST http://localhost:3000/webhook \
  -u phonepe_webhook:webhookpass123 \
  -H "Content-Type: application/json" \
  -H "X-VERIFY: your_signature" \
  -H "ngrok-skip-browser-warning: true" \
  -d '{
    "response": {
      "code": "PAYMENT_SUCCESS",
      "data": {
        "merchantId": "test",
        "transactionId": "test123"
      }
    }
  }'
```

**Note:** The `-u` flag provides Basic Authentication (username:password).

## 🚨 Production Deployment

1. **Set environment variables:**
   ```bash
   NODE_ENV=production
   ```

2. **Use process manager (PM2 recommended):**
   ```bash
   npm install -g pm2
   pm2 start server.js --name phonepe-webhook
   ```

3. **Configure reverse proxy (Nginx):**
   ```nginx
   location / {
       proxy_pass http://localhost:3000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
       proxy_set_header Host $host;
       proxy_cache_bypass $http_upgrade;
   }
   ```

4. **Enable HTTPS** - Use SSL/TLS certificates (Let's Encrypt recommended)

5. **Monitor logs:**
   ```bash
   pm2 logs phonepe-webhook
   ```

## 📊 PhonePe Webhook Setup

1. **Start your local server:**
   ```bash
   npm start
   ```

2. **Start ngrok tunnel:**
   ```bash
   ngrok http 3000
   ```

3. **Configure PhonePe webhook URL:**
   - Use your ngrok URL: `https://phlegmatic-sebacic-marie.ngrok-free.dev/webhook`
   - The server automatically handles ngrok-specific headers

4. **Important Notes:**
   - The server is configured to handle ngrok free tier requirements
   - Webhook signature verification is skipped in development mode
   - All webhook data is automatically saved to MongoDB
   - Empty webhook bodies are handled gracefully for debugging

## 🛠️ Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB is running
- Check connection string format
- Ensure network access (for Atlas)

### Webhook Signature Verification Fails
- Verify `PHONEPE_SALT_KEY` is correct
- Check PhonePe documentation for signature algorithm
- In development, signature verification is skipped

### Rate Limiting Issues
- Adjust `RATE_LIMIT_MAX` and `RATE_LIMIT_WINDOW_MS` in `.env`
- Check if multiple IPs are sharing the same rate limit

## 📄 License

ISC

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

**Built with ❤️ for production use**
