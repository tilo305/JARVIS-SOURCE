# Ollama DNS/Network Troubleshooting Guide
## Resolving "dial tcp: lookup registry.ollama.ai" Timeout Errors

**Error Message:**
```
Error: pull model manifest: Get "https://registry.ollama.ai/v2/library/llama3.3/manifests/70b": 
dial tcp: lookup registry.ollama.ai on 10.255.255.254:53: read udp 10.255.255.254:57011->10.255.255.254:53: i/o timeout
```

---

## 🎯 Quick Diagnosis

### Your Issue
- DNS server (`10.255.255.254:53`) is timing out
- Cannot resolve `registry.ollama.ai` 
- This is typically a **network/DNS configuration problem**, not an Ollama issue

---

## ✅ Solutions (Try in Order)

### Solution 1: Change DNS Server (Recommended)

#### Windows (PowerShell as Administrator)

```powershell
# Check current DNS settings
Get-DnsClientServerAddress -AddressFamily IPv4

# Change to Google DNS (temporary)
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses "8.8.8.8","8.8.4.4"

# OR use Cloudflare DNS
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses "1.1.1.1","1.0.0.1"

# If using WiFi, replace "Ethernet" with your WiFi adapter name
# Find adapter name: Get-NetAdapter
```

#### Windows (Network Settings GUI)
1. Open **Settings** → **Network & Internet** → **Status**
2. Click **Change adapter options**
3. Right-click your active network adapter → **Properties**
4. Select **Internet Protocol Version 4 (TCP/IPv4)** → **Properties**
5. Select **Use the following DNS server addresses:**
   - Preferred: `8.8.8.8`
   - Alternate: `8.8.4.4`
6. Click **OK** and restart network adapter

#### Test DNS Resolution
```powershell
# Flush DNS cache
ipconfig /flushdns

# Test resolution
nslookup registry.ollama.ai
ping registry.ollama.ai
```

---

### Solution 2: Check Network Connectivity

```powershell
# Test internet connectivity
ping google.com

# Test Ollama registry specifically
ping registry.ollama.ai

# Test DNS resolution
nslookup registry.ollama.ai 8.8.8.8
```

---

### Solution 3: Configure Proxy (If Behind Corporate Firewall)

If you're behind a corporate firewall/proxy:

#### Set Proxy Environment Variables
```powershell
# PowerShell (temporary for current session)
$env:HTTP_PROXY = "http://proxy.company.com:8080"
$env:HTTPS_PROXY = "http://proxy.company.com:8080"
$env:NO_PROXY = "localhost,127.0.0.1"

# Windows System Proxy (permanent)
# Settings → Network & Internet → Proxy → Manual proxy setup
```

#### Configure Ollama to Use Proxy
```powershell
# Set Ollama-specific proxy
$env:OLLAMA_PROXY = "http://proxy.company.com:8080"
```

---

### Solution 4: Check Firewall/Antivirus

```powershell
# Check Windows Firewall
Get-NetFirewallRule | Where-Object {$_.DisplayName -like "*Ollama*"}

# Temporarily disable firewall to test (not recommended for production)
# Windows Defender → Firewall & network protection → Turn off for testing
```

**Note:** Temporarily disable antivirus/firewall to test if it's blocking the connection.

---

### Solution 5: VPN/Network Issues

If you're on a VPN or special network:

1. **Disconnect VPN temporarily** and try again
2. **Switch networks** (WiFi to Ethernet or vice versa)
3. **Restart network adapter:**
   ```powershell
   # Disable
   Disable-NetAdapter -Name "Ethernet" -Confirm:$false
   
   # Wait 5 seconds
   Start-Sleep -Seconds 5
   
   # Enable
   Enable-NetAdapter -Name "Ethernet" -Confirm:$false
   ```

---

### Solution 6: Use Alternative DNS Resolution

#### Force DNS Query via Specific Server
```powershell
# Test with Google DNS
nslookup registry.ollama.ai 8.8.8.8

# Test with Cloudflare DNS
nslookup registry.ollama.ai 1.1.1.1
```

If these work but your default DNS doesn't, change your DNS server (see Solution 1).

---

### Solution 7: Reset Network Stack

```powershell
# Run PowerShell as Administrator
# Reset Winsock
netsh winsock reset

# Reset TCP/IP stack
netsh int ip reset

# Flush DNS
ipconfig /flushdns

# Release and renew IP
ipconfig /release
ipconfig /renew

# Restart computer
Restart-Computer
```

---

## 🧪 Verification Steps

After applying any solution, verify:

```powershell
# 1. Test DNS resolution
nslookup registry.ollama.ai

# Expected output:
# Name:    registry.ollama.ai
# Addresses:  104.21.75.227
#           172.67.182.229

# 2. Test connectivity
ping registry.ollama.ai

# 3. Test Ollama pull
ollama pull llama3.3:70b
```

---

## 📝 Alternative: Manual Model Download

If network issues persist, you can manually download models:

### Step 1: Get Model Information
```bash
# Get model manifest URL
# Visit: https://registry.ollama.ai/v2/library/llama3.3/manifests/70b
```

### Step 2: Download Model Files
```bash
# Model files location on Windows:
# %HOMEPATH%\.ollama\models\blobs\
```

### Step 3: Place Files in Ollama Directory
```powershell
# Find Ollama models directory
$ollamaModels = "$env:USERPROFILE\.ollama\models"

# Create directory if it doesn't exist
New-Item -ItemType Directory -Force -Path $ollamaModels
```

**Note:** Manual download is complex. Prefer fixing DNS/network issues instead.

---

## 🔍 Diagnostic Commands

Run these to gather diagnostic information:

```powershell
# 1. Check DNS servers
Get-DnsClientServerAddress -AddressFamily IPv4

# 2. Check network adapters
Get-NetAdapter | Select-Object Name, Status, LinkSpeed

# 3. Check DNS cache
ipconfig /displaydns | Select-String "ollama"

# 4. Trace route to Ollama
tracert registry.ollama.ai

# 5. Check proxy settings
netsh winhttp show proxy

# 6. Test HTTPS connection
Test-NetConnection -ComputerName registry.ollama.ai -Port 443
```

---

## ✅ Success Indicators

You'll know it's working when:

```bash
# DNS resolution works
nslookup registry.ollama.ai
# Returns IP addresses (not timeout)

# Ollama pull starts successfully
ollama pull llama3.3:70b
# Shows: "pulling manifest" (not DNS error)

# Download progress appears
# pulling 5b8e3c8c7b69... 100% ▕████████████████████████▏ 40 GB
```

---

## 🚨 If Still Failing

1. **Check with Network Administrator** (if on corporate network)
2. **Try different network** (mobile hotspot, different WiFi)
3. **Check Ollama status page:** https://status.ollama.ai
4. **Review Ollama logs:**
   ```powershell
   # Windows logs location
   Get-Content "$env:LOCALAPPDATA\Ollama\server.log"
   ```

---

## 📚 Related Documentation

- **Main Ollama Docs:** `OLLAMA/oLLAmA dOcS.md`
- **Installation Guide:** `OLLAMA/INSTALLATION-SETUP.md`
- **Implementation Guide:** `OLLAMA/OLLAMA-IMPLEMENTATION-GUIDE.md`

---

## 🎯 Quick Fix Summary

**Most Common Solution:**
1. Change DNS to `8.8.8.8` / `8.8.4.4` (Google) or `1.1.1.1` / `1.0.0.1` (Cloudflare)
2. Flush DNS cache: `ipconfig /flushdns`
3. Test: `nslookup registry.ollama.ai`
4. Retry: `ollama pull llama3.3:70b`

---

**Last Updated:** 2025-11-20  
**Tested On:** Windows 10/11

