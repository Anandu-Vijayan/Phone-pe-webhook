# Ngrok Setup Guide for Windows

## Problem
`ngrok` command is not recognized - ngrok is not installed or not in your PATH.

## Solution: Install Ngrok

### Method 1: Using Chocolatey (Recommended - Easiest)

1. **Install Chocolatey (if not already installed):**
   Open PowerShell as Administrator and run:
   ```powershell
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   ```

2. **Install ngrok:**
   ```powershell
   choco install ngrok
   ```

3. **Verify installation:**
   ```powershell
   ngrok version
   ```

### Method 2: Manual Installation

1. **Download ngrok:**
   - Go to: https://ngrok.com/download
   - Download the Windows version (ZIP file)

2. **Extract the ZIP:**
   - Extract `ngrok.exe` to a folder (e.g., `C:\ngrok\`)

3. **Add to PATH:**
   - Press `Win + X` and select "System"
   - Click "Advanced system settings"
   - Click "Environment Variables"
   - Under "System Variables", find "Path" and click "Edit"
   - Click "New" and add the path where you extracted ngrok (e.g., `C:\ngrok\`)
   - Click "OK" on all dialogs

4. **Restart PowerShell** (close and reopen)

5. **Verify installation:**
   ```powershell
   ngrok version
   ```

### Method 3: Quick Install (Using Scoop)

1. **Install Scoop (if not installed):**
   ```powershell
   Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
   irm get.scoop.sh | iex
   ```

2. **Install ngrok:**
   ```powershell
   scoop install ngrok
   ```

3. **Verify installation:**
   ```powershell
   ngrok version
   ```

---

## After Installation

### Step 1: Add Your Auth Token

Once ngrok is installed, run:
```powershell
ngrok config add-authtoken 35gYfSEdCHtGN5P0gVF1ub7yckj_7YJyZW8vSFx1ijZNNovJR
```

### Step 2: Start Your Server

In one terminal, start your Node.js server:
```powershell
npm start
```

### Step 3: Start Ngrok Tunnel

In another terminal, start ngrok:
```powershell
ngrok http 3000
```

This will give you a public URL like:
```
https://phlegmatic-sebacic-marie.ngrok-free.dev
```

### Step 4: Use the Webhook URL

Your webhook URL will be:
```
https://phlegmatic-sebacic-marie.ngrok-free.dev/webhook
```

---

## Troubleshooting

### If ngrok still not recognized after installation:

1. **Check if ngrok is installed:**
   ```powershell
   where.exe ngrok
   ```

2. **If found, restart PowerShell completely**

3. **If not found, verify PATH:**
   ```powershell
   $env:Path -split ';' | Select-String ngrok
   ```

4. **Try full path:**
   ```powershell
   C:\ngrok\ngrok.exe config add-authtoken 35gYfSEdCHtGN5P0gVF1ub7yckj_7YJyZW8vSFx1ijZNNovJR
   ```

### Alternative: Use ngrok.exe directly

If PATH doesn't work, you can always use the full path:
```powershell
# Download ngrok.exe to your project folder
# Then run:
.\ngrok.exe http 3000
```

---

## Quick Setup Script

Save this as `setup-ngrok.ps1` and run it:

```powershell
# Check if ngrok exists
if (Get-Command ngrok -ErrorAction SilentlyContinue) {
    Write-Host "✅ Ngrok is already installed"
    ngrok version
} else {
    Write-Host "📥 Installing ngrok..."
    
    # Download ngrok
    $ngrokUrl = "https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-windows-amd64.zip"
    $downloadPath = "$env:TEMP\ngrok.zip"
    $extractPath = "$env:USERPROFILE\ngrok"
    
    Invoke-WebRequest -Uri $ngrokUrl -OutFile $downloadPath
    Expand-Archive -Path $downloadPath -DestinationPath $extractPath -Force
    
    # Add to PATH for current session
    $env:Path += ";$extractPath"
    
    Write-Host "✅ Ngrok installed to: $extractPath"
    Write-Host "⚠️  Add this to your PATH permanently: $extractPath"
    
    # Add auth token
    & "$extractPath\ngrok.exe" config add-authtoken 35gYfSEdCHtGN5P0gVF1ub7yckj_7YJyZW8vSFx1ijZNNovJR
    
    Write-Host "✅ Auth token added!"
}
```

---

## Next Steps

After ngrok is installed and configured:

1. ✅ Start your server: `npm start`
2. ✅ Start ngrok: `ngrok http 3000`
3. ✅ Copy the ngrok URL
4. ✅ Update PhonePe webhook URL with your ngrok URL
5. ✅ Test the webhook!

