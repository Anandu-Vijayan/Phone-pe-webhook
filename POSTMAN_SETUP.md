# Postman Collection Setup Guide

This guide will help you import and use the Postman collection for testing the PhonePe Webhook API.

## 📦 Single File - All in One

**PhonePe_Webhook_Complete.postman_collection.json** - Complete collection with all endpoints and variables included!

## 🚀 Quick Import

1. Open Postman
2. Click **Import** button (top left)
3. Select **File** tab
4. Choose `PhonePe_Webhook_Complete.postman_collection.json`
5. Click **Import**

That's it! The collection is ready to use with default variables.

## 📝 Collection Variables

The collection includes default variables. You can update them or create environments:

| Variable | Default Value | Description |
|----------|---------------|-------------|
| `base_url` | `http://localhost:3000` | Your API base URL |
| `ngrok_url` | `https://phlegmatic-sebacic-marie.ngrok-free.dev` | Your ngrok URL |
| `merchant_id` | `your_merchant_id` | Your PhonePe merchant ID |
| `webhook_signature` | (empty) | Webhook signature (optional for testing) |
| `webhook_id` | (empty) | Auto-populated after webhook creation |
| `webhook_username` | `phonepe_webhook` | Basic Auth username for webhook |
| `webhook_password` | `webhookpass123` | Basic Auth password for webhook |

### To Update Variables:

1. Click on collection name in left sidebar
2. Go to **Variables** tab
3. Update values as needed
4. Or create an **Environment** for different configurations

## 🧪 Testing Endpoints

### 1. Health Check
- **Method:** GET
- **URL:** `{{base_url}}/`
- **Description:** Check server status and database connection

### 2. Receive Webhook
- **Method:** POST
- **URL:** `{{base_url}}/webhook`
- **Authentication:** Basic Auth
  - Username: `{{webhook_username}}` (default: `phonepe_webhook`)
  - Password: `{{webhook_password}}` (default: `webhookpass123`)
- **Headers:**
  - `Content-Type: application/json`
  - `X-VERIFY: {{webhook_signature}}` (optional in dev)
  - `ngrok-skip-browser-warning: true` (for ngrok)
- **Body:** JSON payload with payment data

**Example Payloads Included:**
- ✅ Payment Success
- ❌ Payment Failure
- ⏳ Payment Pending

### 3. Get All Webhooks
- **Method:** GET
- **URL:** `{{base_url}}/webhook/data?page=1&limit=50`
- **Query Params:**
  - `page` - Page number (default: 1)
  - `limit` - Items per page (default: 50, max: 100)

### 4. Get Webhook by ID
- **Method:** GET
- **URL:** `{{base_url}}/webhook/data/:id`
- **Path Variable:**
  - `id` - MongoDB document ID (auto-saved after webhook creation)

## 🔄 Workflow

1. **Start your server:**
   ```bash
   npm start
   ```

2. **Test Health Check:**
   - Run "Health Check" request
   - Verify server is running and DB is connected

3. **Send Test Webhook:**
   - Run "Receive Webhook" request
   - The `id` is automatically saved to `webhook_id` variable

4. **Retrieve Webhook Data:**
   - Run "Get All Webhooks" to see all stored webhooks
   - Run "Get Webhook by ID" - it uses the auto-saved ID

## 🔐 Webhook Signature

For production, PhonePe sends webhooks with an `X-VERIFY` header containing a SHA256 signature.

**Signature Calculation:**
```
SHA256(payload + saltKey)
```

To test with signature:
1. Calculate signature using your salt key
2. Update `webhook_signature` collection variable
3. The signature will be automatically included in requests

## 📊 Test Scripts

The collection includes automated test scripts that verify:
- ✅ Status code is 200
- ✅ Response has `success` field
- ✅ Response structure is correct
- ✅ Data types are valid
- ✅ Auto-saves webhook ID after creation

View test results in the **Test Results** tab after running requests.

## 🌐 Using with Ngrok

To test with your ngrok URL:

1. Update `base_url` collection variable to your ngrok URL:
   ```
   https://phlegmatic-sebacic-marie.ngrok-free.dev
   ```

2. All requests automatically include:
   - `ngrok-skip-browser-warning: true` header
   - Proper CORS headers

## 💡 Tips

- **Save Responses:** Right-click on response → Save Response → Save as Example
- **Duplicate Requests:** Right-click → Duplicate to create variations
- **Collection Runner:** Use Collection Runner to test all endpoints sequentially
- **Variables:** Update collection variables or create environments for different configs

## 🐛 Troubleshooting

### Connection Refused
- Ensure your server is running on the correct port
- Check `base_url` collection variable

### 401 Unauthorized
- In development, signature verification is skipped
- For production, ensure `PHONEPE_SALT_KEY` is set correctly

### 429 Too Many Requests
- Rate limit exceeded
- Wait 15 minutes or adjust rate limit in `.env`

### 404 Not Found
- Check the endpoint URL
- Verify route paths match your server configuration

---

**Happy Testing! 🚀**
