# PhonePe SDK Integration Guide

This project now supports PhonePe's official SDK (`pg-sdk-node`) for webhook callback validation.

## 📦 Installation

The SDK is already added to `package.json`. Install dependencies:

```bash
npm install
```

## ⚙️ Configuration

Add these environment variables to your `.env` file:

```env
# PhonePe SDK Configuration
PHONEPE_CLIENT_ID=your_client_id
PHONEPE_CLIENT_SECRET=your_client_secret
PHONEPE_CLIENT_VERSION=1
PHONEPE_ENV=SANDBOX  # Use PRODUCTION when going live
```

### Where to Get Credentials

1. **Client ID & Client Secret:**
   - Log in to your PhonePe Merchant Dashboard
   - Navigate to API Settings / Developer Settings
   - Generate or copy your Client ID and Client Secret

2. **Client Version:**
   - Usually `1` for most implementations
   - Check PhonePe documentation for your specific version

3. **Environment:**
   - `SANDBOX` - For testing/development
   - `PRODUCTION` - For live/production environment

## 🔄 How It Works

### Validation Flow

1. **PhonePe sends webhook** → Your server receives POST request
2. **Basic Auth** → Validates username/password
3. **PhonePe SDK Validation** → Uses `validateCallback()` method
4. **Data Extraction** → Extracts `orderId` and `state` from validated response
5. **Save to MongoDB** → Stores webhook data with validated information

### SDK Validation Process

```javascript
// PhonePe SDK automatically:
1. Validates the authorization header
2. Verifies the callback body
3. Extracts orderId and state
4. Returns validated callback response
```

## 📝 Request Headers

PhonePe sends the authorization data in one of these headers:
- `x-phonepe-authorization` (preferred)
- `x-verify`
- `authorization`

The SDK automatically handles all these formats.

## ✅ Benefits of Using SDK

1. **Official Validation** - Uses PhonePe's official validation method
2. **Automatic Extraction** - Automatically extracts `orderId` and `state`
3. **Type Safety** - Better error handling and type checking
4. **Future Proof** - Automatically updated with PhonePe changes

## 🔧 Fallback Mechanism

If PhonePe SDK is not configured:
- System falls back to legacy signature verification (if `PHONEPE_SALT_KEY` is set)
- Or skips validation in development mode
- Webhook still processes and saves data

## 📊 Validated Data

After SDK validation, you get:

```javascript
req.phonepeCallback = {
  orderId: "ORDER123",
  state: "COMPLETED",
  type: "PG_ORDER_COMPLETED",
  payload: { ... }
}
```

This data is:
- Saved to MongoDB in `metadata.validatedCallback`
- Included in the response to PhonePe
- Logged for debugging

## 🧪 Testing

### Test with SDK Validation

1. **Configure SDK credentials** in `.env`
2. **Start server:**
   ```bash
   npm start
   ```

3. **Send test webhook** using Postman collection
4. **Check logs** for validation status:
   ```
   ✅ PhonePe SDK callback validated successfully
   ```

### Test without SDK (Fallback)

1. **Don't configure SDK credentials** (or remove them)
2. **System will use fallback validation** or skip validation
3. **Webhook still works** but without SDK validation

## 🔍 Debugging

### Check SDK Initialization

Look for this in logs:
```
✅ PhonePe SDK client initialized
```

### Check Validation Status

Look for:
```
✅ PhonePe SDK callback validated successfully
orderId: ORDER123
state: COMPLETED
```

### Common Issues

1. **"SDK not configured"**
   - Add `PHONEPE_CLIENT_ID` and `PHONEPE_CLIENT_SECRET` to `.env`

2. **"Validation failed"**
   - Check authorization header is present
   - Verify credentials are correct
   - Ensure environment matches (SANDBOX vs PRODUCTION)

3. **"Client initialization error"**
   - Verify client version is correct
   - Check credentials format

## 📚 PhonePe SDK Documentation

For more details, refer to:
- PhonePe Developer Documentation
- SDK GitHub Repository: `pg-sdk-node`

## 🚀 Production Checklist

Before going live:

- [ ] Set `PHONEPE_ENV=PRODUCTION`
- [ ] Use production `PHONEPE_CLIENT_ID` and `PHONEPE_CLIENT_SECRET`
- [ ] Test webhook with production credentials
- [ ] Verify `orderId` and `state` are correctly extracted
- [ ] Monitor logs for validation errors

---

**The SDK integration is complete and ready to use!** 🎉

