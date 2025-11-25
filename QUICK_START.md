# Quick Start Guide - Fix Ngrok Error

## 🔴 Current Issue: ERR_NGROK_3200

**Your server is running ✅** but **ngrok tunnel is not running ❌**

## ✅ Quick Fix (2 Steps)

### Step 1: Keep Server Running ✅
Your server is already running on port 3000 - **DON'T CLOSE IT!**

### Step 2: Start Ngrok Tunnel

**Open a NEW PowerShell/terminal window** and run:

```powershell
cd C:\Users\Faircode\Desktop\Personal\Phone-pe-Webhook
.\ngrok\ngrok.exe http 3000
```

**You should see:**
```
Forwarding   https://xxxxx.ngrok-free.dev -> http://localhost:3000
```

## 📋 What You Need Running

You need **TWO terminals open**:

### Terminal 1: Server (Already Running ✅)
```
npm start
```
- Shows: "🚀 Server is running on port 3000"
- **Keep this running!**

### Terminal 2: Ngrok (Start This Now)
```
.\ngrok\ngrok.exe http 3000
```
- Shows: "Forwarding https://xxxxx.ngrok-free.dev"
- **Keep this running too!**

## 🎯 After Starting Ngrok

1. **Copy the new ngrok URL** (it will be different from before)
2. **Update PhonePe webhook URL** with new ngrok URL:
   ```
   https://your-new-ngrok-url.ngrok-free.dev/webhook
   ```
3. **Test it:** Visit the ngrok URL in browser
   - Should see: `{"status":"success",...}`

## ⚠️ Important Notes

- **Free ngrok URLs change** every time you restart ngrok
- **Both must run together:** Server + Ngrok
- **If you close either:** Webhook stops working

## 🔍 Verify It's Working

1. Visit: **http://localhost:4040** (ngrok dashboard)
2. Visit your ngrok URL: `https://your-url.ngrok-free.dev/`
3. Should see server response (not error page)

---

**Start ngrok now and your webhook will work!** 🚀

