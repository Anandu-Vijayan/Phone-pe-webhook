# Postman Import Instructions - All in One File

This guide explains how to import the complete Postman collection with environments.

## 📦 Available Files

### Option 1: Complete Collection (Recommended)
**File:** `PhonePe_Webhook_Complete.postman_collection.json`
- ✅ Complete API collection with all endpoints
- ✅ Collection-level variables (works as default)
- ✅ Pre-configured requests with test scripts
- ✅ All webhook examples (Success, Failure, Pending)
- ✅ Auto-saves webhook ID after creation

### Option 2: Workspace (Advanced)
**File:** `PhonePe_Webhook_Workspace.postman_workspace.json`
- ✅ Collection + Environments in one file
- ✅ Pre-configured Local and Production environments
- ⚠️ Note: Workspace format may require manual environment setup in some Postman versions

## 🚀 Quick Import Steps

### Method 1: Direct Import (Recommended)

1. **Open Postman**
2. **Click Import** (top left corner)
3. **Select File** tab
4. **Choose** `PhonePe_Webhook_Complete.postman_collection.json`
5. **Click Import**

That's it! The collection is ready to use.

### Method 2: Drag and Drop

1. **Open Postman**
2. **Drag** `PhonePe_Webhook_Complete.postman_collection.json` into Postman window
3. **Release** to import

## ⚙️ Setting Up Environments

After importing, create environments for different configurations:

### Local Development Environment

1. Click **Environments** (left sidebar)
2. Click **+** to create new environment
3. Name it: **PhonePe Webhook - Local**
4. Add these variables:

| Variable | Initial Value | Current Value |
|----------|---------------|---------------|
| `base_url` | `http://localhost:3000` | `http://localhost:3000` |
| `ngrok_url` | `https://phlegmatic-sebacic-marie.ngrok-free.dev` | `https://phlegmatic-sebacic-marie.ngrok-free.dev` |
| `merchant_id` | `your_merchant_id` | `your_merchant_id` |
| `webhook_signature` | (leave empty) | (leave empty) |
| `webhook_id` | (leave empty) | (leave empty) |

5. Click **Save**

### Production Environment

1. Create another environment: **PhonePe Webhook - Production**
2. Add these variables:

| Variable | Initial Value | Current Value |
|----------|---------------|---------------|
| `base_url` | `https://your-production-domain.com` | `https://your-production-domain.com` |
| `ngrok_url` | `https://phlegmatic-sebacic-marie.ngrok-free.dev` | `https://phlegmatic-sebacic-marie.ngrok-free.dev` |
| `merchant_id` | `your_production_merchant_id` | `your_production_merchant_id` |
| `webhook_signature` | (your production signature) | (your production signature) |
| `webhook_id` | (leave empty) | (leave empty) |

3. Click **Save**

## 🔄 Using Collection Variables vs Environment Variables

The collection includes **collection-level variables** that work as defaults. When you create environments, environment variables will override collection variables.

**Priority:**
1. Environment variables (highest priority)
2. Collection variables (default/fallback)

## 📝 Quick Start Guide

1. **Import the collection** (see steps above)
2. **Select environment** from dropdown (top right)
   - Choose "PhonePe Webhook - Local" for local testing
3. **Update variables:**
   - Update `merchant_id` with your actual merchant ID
   - Update `ngrok_url` if your ngrok URL changes
4. **Start your server:**
   ```bash
   npm start
   ```
5. **Test Health Check:**
   - Run "Health Check" request
   - Verify server is running
6. **Test Webhook:**
   - Run "Receive Webhook" request
   - Check response for webhook ID
   - The ID is auto-saved to `webhook_id` variable
7. **Retrieve Webhook Data:**
   - Run "Get All Webhooks" to see all stored webhooks
   - Run "Get Webhook by ID" to fetch specific webhook

## 🎯 Using with Ngrok

To test with ngrok:

1. **Start ngrok:**
   ```bash
   ngrok http 3000
   ```

2. **Update environment variable:**
   - Set `base_url` to your ngrok URL: `https://phlegmatic-sebacic-marie.ngrok-free.dev`
   - Or use `{{ngrok_url}}` in requests

3. **All requests include:**
   - `ngrok-skip-browser-warning: true` header
   - Proper CORS headers

## 🔍 Collection Features

### Automated Tests
- ✅ Status code validation
- ✅ Response structure validation
- ✅ Auto-save webhook ID after creation

### Pre-configured Headers
- ✅ Content-Type: application/json
- ✅ X-VERIFY: for signature verification
- ✅ ngrok-skip-browser-warning: for ngrok compatibility

### Example Payloads
- ✅ Payment Success
- ✅ Payment Failure
- ✅ Payment Pending

## 💡 Tips

1. **Switch Environments:** Use the dropdown in top right to quickly switch between local and production
2. **Save Responses:** Right-click response → Save Response → Save as Example
3. **Collection Runner:** Use Collection Runner to test all endpoints sequentially
4. **Variables:** Update `base_url` to switch between localhost and ngrok quickly

## 🐛 Troubleshooting

### Variables Not Working
- Ensure environment is selected (top right dropdown)
- Check variable names match exactly (case-sensitive)
- Verify variable is enabled (checkbox in environment)

### Ngrok Issues
- Ensure `ngrok-skip-browser-warning` header is present
- Check ngrok tunnel is active
- Verify ngrok URL is correct in environment

### Import Errors
- Ensure file is valid JSON
- Check Postman version (should be v10+)
- Try re-downloading the file

---

**Everything you need is in one file!** Just import and start testing! 🚀

