# How to Start Ngrok

## ✅ Ngrok is Installed!

Ngrok has been downloaded to your project folder and your auth token has been configured.

## 🚀 Quick Start

### Step 1: Start Your Server

In one terminal/PowerShell window:
```powershell
npm start
```

Your server will run on `http://localhost:3000`

### Step 2: Start Ngrok Tunnel

In **another** terminal/PowerShell window (keep the server running):
```powershell
.\ngrok\ngrok.exe http 3000
```

Or if you're in the project directory:
```powershell
cd C:\Users\Faircode\Desktop\Personal\Phone-pe-Webhook
.\ngrok\ngrok.exe http 3000
```

### Step 3: Copy Your Public URL

Ngrok will display something like:
```
Forwarding   https://phlegmatic-sebacic-marie.ngrok-free.dev -> http://localhost:3000
```

**Your webhook URL will be:**
```
https://phlegmatic-sebacic-marie.ngrok-free.dev/webhook
```

### Step 4: Configure PhonePe

Use this URL in your PhonePe webhook configuration:
```
https://phlegmatic-sebacic-marie.ngrok-free.dev/webhook
```

**With Basic Auth:**
- Username: `phonepe_webhook`
- Password: `webhookpass123`

---

## 📝 Important Notes

1. **Keep both terminals open:**
   - Terminal 1: Your Node.js server (`npm start`)
   - Terminal 2: Ngrok tunnel (`.\ngrok\ngrok.exe http 3000`)

2. **Ngrok URL changes:**
   - Free tier: URL changes every time you restart ngrok
   - Update PhonePe webhook URL when it changes

3. **Ngrok Dashboard:**
   - Visit: http://localhost:4040
   - See all requests, responses, and replay requests

---

## 🔧 Alternative: Add to PATH (Optional)

If you want to use `ngrok` command directly (without `.\ngrok\ngrok.exe`):

1. Add to PATH:
   ```powershell
   $ngrokPath = "$PWD\ngrok"
   [Environment]::SetEnvironmentVariable("Path", $env:Path + ";$ngrokPath", "User")
   ```

2. Restart PowerShell

3. Now you can use:
   ```powershell
   ngrok http 3000
   ```

---

## ✅ Test Your Setup

1. Start server: `npm start`
2. Start ngrok: `.\ngrok\ngrok.exe http 3000`
3. Test health check: Visit `https://your-ngrok-url/` in browser
4. Should see: `{"status":"success","message":"PhonePe Webhook Server is running"}`

---

## 🐛 Troubleshooting

### "ERR_NGROK_3200 - Endpoint is offline"
**This means ngrok tunnel is not running or server is not running**

**Fix:**
1. Make sure server is running: `npm start`
2. Make sure ngrok is running: `.\ngrok\ngrok.exe http 3000`
3. Both must be running at the same time!

### "Port 3000 already in use"
- Stop any other server running on port 3000
- Or change port in `.env` file: `PORT=3001`
- Then use: `.\ngrok\ngrok.exe http 3001`

### "Ngrok session expired"
- Free tier has session limits
- Restart ngrok: Press `Ctrl+C` and run again
- **Note:** URL will change when you restart!

### "Connection refused"
- Make sure your server is running first
- Check server is on correct port (default: 3000)
- Wait for server to fully start before starting ngrok

### "Ngrok URL changed"
- **Normal for free tier!** URL changes every restart
- Update PhonePe webhook URL with new ngrok URL
- Update Postman collection variable `ngrok_url`

---

**You're all set! 🎉**

