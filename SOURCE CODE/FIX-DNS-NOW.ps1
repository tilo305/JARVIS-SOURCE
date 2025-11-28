# Quick DNS Fix for Ollama Registry Timeout
# Run this script as Administrator in PowerShell

Write-Host "=== Ollama DNS Fix Script ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Flush DNS cache
Write-Host "[1/4] Flushing DNS cache..." -ForegroundColor Yellow
ipconfig /flushdns
Write-Host "✓ DNS cache flushed" -ForegroundColor Green
Write-Host ""

# Step 2: Test current DNS resolution
Write-Host "[2/4] Testing current DNS resolution..." -ForegroundColor Yellow
try {
    $result = nslookup registry.ollama.ai 2>&1
    if ($result -match "timed out|timeout|failed") {
        Write-Host "✗ DNS resolution failing - will fix DNS settings" -ForegroundColor Red
        $dnsNeedsFix = $true
    } else {
        Write-Host "✓ DNS resolution working" -ForegroundColor Green
        $dnsNeedsFix = $false
    }
} catch {
    Write-Host "✗ DNS test failed: $_" -ForegroundColor Red
    $dnsNeedsFix = $true
}
Write-Host ""

# Step 3: Change DNS to Google DNS (if needed)
if ($dnsNeedsFix) {
    Write-Host "[3/4] Changing DNS server to Google DNS (8.8.8.8, 8.8.4.4)..." -ForegroundColor Yellow
    
    # Get active network adapter
    $adapters = Get-NetAdapter | Where-Object {$_.Status -eq "Up"}
    
    if ($adapters.Count -eq 0) {
        Write-Host "✗ No active network adapters found!" -ForegroundColor Red
        Write-Host "Please check your network connection and run this script again." -ForegroundColor Yellow
        exit 1
    }
    
    foreach ($adapter in $adapters) {
        Write-Host "  Configuring adapter: $($adapter.Name)" -ForegroundColor Cyan
        try {
            Set-DnsClientServerAddress -InterfaceAlias $adapter.Name -ServerAddresses "8.8.8.8","8.8.4.4" -ErrorAction Stop
            Write-Host "  ✓ DNS changed for $($adapter.Name)" -ForegroundColor Green
        } catch {
            Write-Host "  ✗ Failed to change DNS for $($adapter.Name): $_" -ForegroundColor Red
            Write-Host "  Note: You may need to run this script as Administrator" -ForegroundColor Yellow
        }
    }
    
    # Flush DNS again after change
    ipconfig /flushdns
} else {
    Write-Host "[3/4] DNS appears to be working - skipping DNS change" -ForegroundColor Green
}
Write-Host ""

# Step 4: Test Ollama registry connectivity
Write-Host "[4/4] Testing Ollama registry connectivity..." -ForegroundColor Yellow
try {
    $testResult = Test-NetConnection -ComputerName registry.ollama.ai -Port 443 -InformationLevel Quiet -WarningAction SilentlyContinue
    if ($testResult) {
        Write-Host "✓ Successfully connected to registry.ollama.ai" -ForegroundColor Green
    } else {
        Write-Host "✗ Cannot connect to registry.ollama.ai" -ForegroundColor Red
        Write-Host "This might be a firewall or network issue." -ForegroundColor Yellow
    }
} catch {
    Write-Host "✗ Connection test failed: $_" -ForegroundColor Red
}
Write-Host ""

# Final verification
Write-Host "=== Final DNS Test ===" -ForegroundColor Cyan
$finalTest = nslookup registry.ollama.ai 8.8.8.8 2>&1
if ($finalTest -match "Name:\s+registry.ollama.ai") {
    Write-Host "✓ DNS resolution working!" -ForegroundColor Green
    Write-Host ""
    Write-Host "You can now try pulling the model:" -ForegroundColor Cyan
    Write-Host "  ollama pull llama3.3:70b" -ForegroundColor White
} else {
    Write-Host "✗ DNS resolution still failing" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting steps:" -ForegroundColor Yellow
    Write-Host "  1. Check if you're behind a firewall/proxy" -ForegroundColor White
    Write-Host "  2. Try disconnecting VPN if connected" -ForegroundColor White
    Write-Host "  3. Check internet connectivity: ping google.com" -ForegroundColor White
    Write-Host "  4. See full guide: OLLAMA/DNS-NETWORK-TROUBLESHOOTING.md" -ForegroundColor White
}

Write-Host ""
Write-Host "=== Script Complete ===" -ForegroundColor Cyan






