# How the PhonePe Webhook Works - Complete Explanation

This document explains the complete flow of how webhooks work in this system, from PhonePe sending a notification to data being saved in MongoDB.

## 📋 Table of Contents
1. [What is a Webhook?](#what-is-a-webhook)
2. [Complete Flow Diagram](#complete-flow-diagram)
3. [Step-by-Step Process](#step-by-step-process)
4. [Security Layers](#security-layers)
5. [Data Storage](#data-storage)
6. [Example Scenarios](#example-scenarios)

---

## 🔔 What is a Webhook?

A **webhook** is an HTTP callback - a way for PhonePe to automatically notify your server when a payment event occurs (like payment success, failure, or pending). Instead of you constantly checking PhonePe's API, PhonePe sends data directly to your server.

**Real-world analogy:** Like a doorbell - when someone presses it (payment event), it automatically rings at your house (your server) instead of you constantly checking if someone is at the door.

---

## 🔄 Complete Flow Diagram

```
┌─────────────┐
│   PhonePe   │
│   Payment   │
│   Gateway   │
└──────┬──────┘
       │
       │ 1. Payment Event Occurs
       │    (e.g., Payment Success)
       │
       ▼
┌─────────────────────────────────────┐
│  PhonePe Sends HTTP POST Request    │
│  URL: https://your-ngrok-url/webhook│
│  Headers:                            │
│    - Authorization: Basic Auth       │
│    - Content-Type: application/json  │
│    - X-VERIFY: signature (optional)  │
│  Body: Payment data (JSON)          │
└──────────────┬──────────────────────┘
               │
               │ 2. Request Arrives at Your Server
               │
               ▼
┌──────────────────────────────────────┐
│      Your Express Server             │
│      (Port 3000)                     │
└──────────────┬───────────────────────┘
               │
               │ 3. Request Goes Through Middleware Chain
               │
               ▼
┌──────────────────────────────────────┐
│  Middleware Processing (in order):   │
│                                       │
│  1. Ngrok Handler                    │
│     └─> Handles ngrok-specific headers│
│                                       │
│  2. Security Headers (Helmet)        │
│     └─> Adds security HTTP headers   │
│                                       │
│  3. Body Parser                      │
│     └─> Parses JSON request body     │
│                                       │
│  4. CORS                             │
│     └─> Allows cross-origin requests  │
│                                       │
│  5. Rate Limiting                    │
│     └─> Prevents too many requests   │
│                                       │
│  6. Route Handler: POST /webhook     │
│     └─> Routes to webhook endpoint   │
└──────────────┬───────────────────────┘
               │
               │ 4. Webhook-Specific Middleware
               │
               ▼
┌──────────────────────────────────────┐
│  Webhook Endpoint Security:         │
│                                       │
│  1. Basic Authentication              │
│     └─> Checks username/password     │
│         Username: phonepe_webhook     │
│         Password: webhookpass123     │
│                                       │
│  2. Rate Limiting (Webhook-specific) │
│     └─> 100 requests per 15 minutes  │
│                                       │
│  3. Payload Validation               │
│     └─> Validates JSON structure     │
│                                       │
│  4. Signature Verification (optional)│
│     └─> Verifies PhonePe signature   │
│         (skipped in development)      │
└──────────────┬───────────────────────┘
               │
               │ 5. All Checks Passed
               │
               ▼
┌──────────────────────────────────────┐
│  Webhook Controller                  │
│  (processWebhook function)            │
│                                       │
│  1. Logs incoming webhook             │
│  2. Extracts webhook data:            │
│     - Payload (payment data)          │
│     - Headers (X-VERIFY, etc.)        │
│     - Metadata (IP, timestamp, etc.)  │
│  3. Creates data structure            │
└──────────────┬───────────────────────┘
               │
               │ 6. Save to Database
               │
               ▼
┌──────────────────────────────────────┐
│  MongoDB Database                    │
│  Collection: webhook_data            │
│                                       │
│  Document Structure:                 │
│  {                                    │
│    payload: { ... },                 │
│    headers: { ... },                 │
│    metadata: {                        │
│      ip: "xxx.xxx.xxx.xxx",          │
│      timestamp: "2024-01-01...",      │
│      source: "phonepe"                │
│    },                                 │
│    createdAt: "2024-01-01...",       │
│    updatedAt: "2024-01-01..."        │
│  }                                    │
└──────────────┬───────────────────────┘
               │
               │ 7. Data Saved Successfully
               │
               ▼
┌──────────────────────────────────────┐
│  Response Sent to PhonePe             │
│                                       │
│  Status: 200 OK                      │
│  Body: {                             │
│    success: true,                     │
│    message: "Webhook received...",   │
│    id: "mongodb_document_id",        │
│    timestamp: "2024-01-01..."        │
│  }                                    │
└──────────────┬───────────────────────┘
               │
               │ 8. PhonePe Receives Confirmation
               │
               ▼
         ✅ Process Complete!
```

---

## 📝 Step-by-Step Process

### Step 1: Payment Event Occurs
- A customer makes a payment through PhonePe
- Payment can be: **Success**, **Failure**, or **Pending**
- PhonePe processes the payment

### Step 2: PhonePe Sends Webhook
PhonePe makes an HTTP POST request to your webhook URL:
```
POST https://phlegmatic-sebacic-marie.ngrok-free.dev/webhook
```

**Request includes:**
- **Authorization Header:** Basic Auth with username and password
- **Content-Type:** `application/json`
- **X-VERIFY Header:** (Optional) Signature for verification
- **Body:** JSON containing payment information

**Example Request Body:**
```json
{
  "response": {
    "code": "PAYMENT_SUCCESS",
    "message": "Payment processed successfully",
    "data": {
      "merchantId": "MERCHANT123",
      "merchantTransactionId": "MT7850590068188104",
      "amount": 10000,
      "state": "COMPLETED",
      "responseCode": "SUCCESS",
      "paymentInstrument": {
        "type": "UPI",
        "utr": "UPI123456789012"
      }
    }
  }
}
```

### Step 3: Request Arrives at Your Server
- Your Express server (running on port 3000) receives the request
- Ngrok tunnel forwards the request from public URL to localhost:3000

### Step 4: Middleware Processing
The request goes through multiple middleware layers:

1. **Ngrok Handler** - Handles ngrok-specific requirements
2. **Security Headers** - Adds security HTTP headers
3. **Body Parser** - Converts JSON string to JavaScript object
4. **CORS** - Allows cross-origin requests
5. **Rate Limiting** - Prevents abuse (100 requests per 15 minutes)

### Step 5: Webhook Endpoint Security
When the request reaches `/webhook` endpoint, it goes through:

#### 5.1 Basic Authentication
```javascript
// Checks if request has correct username/password
Username: phonepe_webhook
Password: webhookpass123
```
- If credentials are wrong → Returns 401 Unauthorized
- If credentials are correct → Proceeds to next step

#### 5.2 Rate Limiting
- Checks if too many requests from same IP
- Limit: 100 requests per 15 minutes
- If exceeded → Returns 429 Too Many Requests

#### 5.3 Payload Validation
- Validates that request body is valid JSON
- Checks basic structure

#### 5.4 Signature Verification (Optional)
- If `PHONEPE_SALT_KEY` is configured, verifies the signature
- In development mode, this is skipped

### Step 6: Webhook Controller Processing
The `processWebhook` function:

1. **Logs the incoming webhook:**
   ```javascript
   logger.info('📥 Received webhook from PhonePe', {
     ip: req.ip,
     userAgent: req.get('user-agent'),
     bodySize: JSON.stringify(req.body).length
   });
   ```

2. **Extracts and structures the data:**
   ```javascript
   const webhookData = {
     payload: req.body,           // The payment data
     headers: {                    // Important headers
       'x-verify': req.headers['x-verify'],
       'content-type': req.headers['content-type']
     },
     metadata: {                   // Request metadata
       ip: req.ip,
       timestamp: new Date(),
       source: 'phonepe',
       url: req.originalUrl,
       method: req.method
     }
   };
   ```

3. **Handles empty bodies gracefully:**
   - If body is empty, still saves the request for debugging

### Step 7: Save to MongoDB
The webhook data is saved to MongoDB:

```javascript
const savedData = await WebhookData.create(webhookData);
```

**MongoDB Document Structure:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "payload": {
    "response": {
      "code": "PAYMENT_SUCCESS",
      "data": { ... }
    }
  },
  "headers": {
    "x-verify": "abc123...",
    "content-type": "application/json"
  },
  "metadata": {
    "ip": "192.168.1.1",
    "timestamp": "2024-01-01T12:00:00.000Z",
    "source": "phonepe",
    "url": "/webhook",
    "method": "POST"
  },
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

### Step 8: Send Response to PhonePe
After successful save, server responds:

```json
{
  "success": true,
  "message": "Webhook received and processed successfully",
  "id": "507f1f77bcf86cd799439011",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**Status Code:** 200 OK

PhonePe receives this confirmation and knows the webhook was processed successfully.

---

## 🔒 Security Layers

Your webhook endpoint has **multiple security layers**:

### Layer 1: Basic Authentication
- **Purpose:** Prevents unauthorized access
- **Method:** Username/Password in HTTP header
- **Credentials:** 
  - Username: `phonepe_webhook`
  - Password: `webhookpass123`

### Layer 2: Rate Limiting
- **Purpose:** Prevents DDoS attacks and abuse
- **Limit:** 100 requests per 15 minutes per IP
- **Action:** Blocks requests if limit exceeded

### Layer 3: Signature Verification (Optional)
- **Purpose:** Verifies request actually came from PhonePe
- **Method:** SHA256 hash verification
- **Status:** Optional (skipped in development)

### Layer 4: Input Validation
- **Purpose:** Ensures data is in correct format
- **Method:** Validates JSON structure

### Layer 5: Error Handling
- **Purpose:** Prevents crashes and information leakage
- **Method:** Catches errors and returns safe error messages

---

## 💾 Data Storage

### What Gets Saved?

1. **Payload:** Complete payment data from PhonePe
2. **Headers:** Important HTTP headers (X-VERIFY, Content-Type, etc.)
3. **Metadata:** 
   - IP address of sender
   - Timestamp of request
   - Source (always "phonepe")
   - URL and HTTP method

### MongoDB Collection

- **Collection Name:** `webhook_data`
- **Indexes:** 
  - `createdAt` (for sorting by date)
  - `metadata.source` (for filtering by source)
  - `metadata.ip` (for tracking by IP)

### Retrieving Data

You can retrieve webhook data using:

1. **Get All Webhooks:**
   ```
   GET /webhook/data?page=1&limit=50
   ```

2. **Get Specific Webhook:**
   ```
   GET /webhook/data/:id
   ```

---

## 📊 Example Scenarios

### Scenario 1: Successful Payment Webhook

**PhonePe sends:**
```json
{
  "response": {
    "code": "PAYMENT_SUCCESS",
    "data": {
      "merchantTransactionId": "MT123",
      "amount": 10000,
      "state": "COMPLETED"
    }
  }
}
```

**Your server:**
1. ✅ Authenticates request
2. ✅ Validates payload
3. ✅ Saves to MongoDB
4. ✅ Returns success response

**Result:** Payment data saved, PhonePe notified of success

---

### Scenario 2: Failed Payment Webhook

**PhonePe sends:**
```json
{
  "response": {
    "code": "PAYMENT_ERROR",
    "data": {
      "merchantTransactionId": "MT124",
      "amount": 5000,
      "state": "FAILED",
      "errorCode": "INSUFFICIENT_BALANCE"
    }
  }
}
```

**Your server:**
1. ✅ Authenticates request
2. ✅ Validates payload
3. ✅ Saves failure data to MongoDB
4. ✅ Returns success response

**Result:** Failure data saved for analysis

---

### Scenario 3: Unauthorized Access Attempt

**Attacker sends request without credentials:**
```
POST /webhook
(No Authorization header)
```

**Your server:**
1. ❌ Basic Auth fails
2. ❌ Returns 401 Unauthorized
3. ❌ Request rejected, nothing saved

**Result:** Security breach prevented

---

### Scenario 4: Rate Limit Exceeded

**Attacker sends 101 requests in 15 minutes:**
```
Request 1-100: ✅ Allowed
Request 101: ❌ Blocked
```

**Your server:**
1. ✅ First 100 requests processed
2. ❌ Request 101 returns 429 Too Many Requests

**Result:** DDoS attack prevented

---

## 🎯 Key Points

1. **Webhooks are Push Notifications:** PhonePe pushes data to you, you don't pull it
2. **Automatic Processing:** No manual intervention needed
3. **Secure:** Multiple layers of security protect your endpoint
4. **Persistent Storage:** All webhooks are saved to MongoDB for later analysis
5. **Reliable:** Error handling ensures system stability
6. **Traceable:** Every webhook is logged with metadata

---

## 🔍 Monitoring & Debugging

### Logs
All webhook activity is logged:
- **Location:** `logs/combined.log` and `logs/error.log`
- **Information:** Request details, authentication status, save status

### Health Check
Monitor server status:
```
GET http://localhost:3000/
```
Returns server health, database connection status, and system metrics.

---

## ✅ Summary

**In simple terms:**
1. PhonePe sends payment notification → Your server
2. Your server authenticates and validates → Security checks
3. Your server saves the data → MongoDB database
4. Your server confirms receipt → PhonePe

**The entire process happens automatically in seconds!**

---

**Need help?** Check the logs in `logs/` directory or use the health check endpoint to monitor system status.

