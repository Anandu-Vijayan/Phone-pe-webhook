# PhonePe Amount Conversion - Paise to Rupees

## 💰 Understanding PhonePe Amount Format

**PhonePe sends all amounts in PAISE (smallest currency unit), not in Rupees!**

### Conversion Formula:
```
1 Rupee = 100 Paise
Amount in Rupees = Amount in Paise ÷ 100
```

### Examples:

| Payment Amount | PhonePe Sends (Paise) | Conversion |
|---------------|----------------------|------------|
| ₹1 | 100 paise | 100 ÷ 100 = ₹1 |
| ₹10 | 1000 paise | 1000 ÷ 100 = ₹10 |
| ₹100 | 10000 paise | 10000 ÷ 100 = ₹100 |
| ₹1000 | 100000 paise | 100000 ÷ 100 = ₹1000 |

## 📊 Your Payment Example

**You paid:** ₹100  
**PhonePe sent:** 10000 paise  
**This is correct!** ✅

```
10000 paise ÷ 100 = ₹100
```

## 🔧 Automatic Conversion

The system now automatically converts amounts and stores both values:

### In MongoDB:
```json
{
  "metadata": {
    "payment": {
      "amountInPaise": 10000,
      "amountInRupees": 100,
      "formattedAmount": "₹100.00",
      "orderId": "OMO2511251248457345876535",
      "state": "COMPLETED",
      "merchantId": "M23PEWICDBGTQ"
    }
  }
}
```

### In API Response:
```json
{
  "success": true,
  "payment": {
    "amount": "₹100.00",
    "amountInPaise": 10000,
    "amountInRupees": 100,
    "orderId": "OMO2511251248457345876535",
    "state": "COMPLETED"
  }
}
```

## 📝 Quick Reference

### Common Amounts:

| Rupees | Paise |
|--------|-------|
| ₹1 | 100 |
| ₹10 | 1,000 |
| ₹50 | 5,000 |
| ₹100 | 10,000 |
| ₹500 | 50,000 |
| ₹1,000 | 100,000 |
| ₹5,000 | 500,000 |
| ₹10,000 | 1,000,000 |

## 🧮 Manual Conversion

### To Convert Paise to Rupees:
```javascript
const paise = 10000;
const rupees = paise / 100;  // Result: 100
```

### To Convert Rupees to Paise:
```javascript
const rupees = 100;
const paise = rupees * 100;  // Result: 10000
```

## ✅ What's Stored in Database

For your payment of ₹100:

```json
{
  "payload": {
    "amount": 10000  // Original from PhonePe (in paise)
  },
  "metadata": {
    "payment": {
      "amountInPaise": 10000,      // Original amount
      "amountInRupees": 100,        // Converted for easy reading
      "formattedAmount": "₹100.00",  // Formatted with currency symbol
      "orderId": "OMO2511251248457345876535",
      "state": "COMPLETED",
      "merchantOrderId": "TXN1764055126069A2AC2F9F"
    }
  }
}
```

## 💡 Why PhonePe Uses Paise?

1. **Precision:** Avoids decimal issues
2. **Standard Practice:** Common in Indian payment gateways
3. **No Rounding Errors:** Integer values only
4. **International Compatibility:** Similar to cents in dollars

## 🔍 How to Query

### Get payments by amount in rupees:
```javascript
// Find payments of ₹100
db.webhook_data.find({
  "metadata.payment.amountInRupees": 100
})

// Find payments greater than ₹500
db.webhook_data.find({
  "metadata.payment.amountInRupees": { $gt: 500 }
})
```

### Get payments by amount in paise:
```javascript
// Find payments of 10000 paise (₹100)
db.webhook_data.find({
  "metadata.payment.amountInPaise": 10000
})
```

---

**Remember: PhonePe always sends amounts in PAISE, not Rupees!**  
**10000 paise = ₹100 ✅**

