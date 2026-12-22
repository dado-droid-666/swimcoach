# Diagnóstico de MP_WEBHOOK_SECRET
# Toma la clave secreta del portapapeles, firma un evento "payment" inocuo
# y comprueba si Render acepta la firma. NUNCA imprime la clave.

param(
    [string]$Uri = "https://swimcoach-ss5j.onrender.com/api/subscription/webhook"
)

$ErrorActionPreference = "Stop"
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}

$secure = Read-Host -Prompt "Pega la clave secreta (no se mostrara)" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $secret = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr).Trim() }
finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
if (-not $secret) {
    Write-Host "No se recibio ninguna clave. Vuelve a ejecutar y pegala."
    exit 1
}

$sha = [System.Security.Cryptography.SHA256]::Create()
$fp = -join ($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($secret)) | ForEach-Object { $_.ToString("x2") })
$fp = $fp.Substring(0, 12)
Write-Host ("Clave leida: longitud=" + $secret.Length + " fingerprint=" + $fp)

$dataId = "123456"
$requestId = [guid]::NewGuid().ToString()
$ts = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds().ToString()
$manifest = "id:$dataId;request-id:$requestId;ts:$ts;"

$hmac = [System.Security.Cryptography.HMACSHA256]::new([Text.Encoding]::UTF8.GetBytes($secret))
$hash = -join ($hmac.ComputeHash([Text.Encoding]::UTF8.GetBytes($manifest)) | ForEach-Object { $_.ToString("x2") })

$headers = @{
    "x-signature" = "ts=$ts,v1=$hash"
    "x-request-id" = $requestId
}
$body = '{"type":"payment","data":{"id":"123456"}}'

for ($i = 1; $i -le 2; $i++) {
    try {
        $r = Invoke-WebRequest -UseBasicParsing -Method POST -Uri $Uri -Headers $headers `
            -ContentType "application/json" -Body $body -TimeoutSec 90
        Write-Host ("Resultado: HTTP " + [int]$r.StatusCode + " " + $r.Content)
        Write-Host "OK: Render acepta esta clave."
        exit 0
    } catch {
        $resp = $_.Exception.Response
        if ($resp -and $resp.StatusCode) {
            $code = $resp.StatusCode.value__
            if (-not $code) { $code = [int]$resp.StatusCode }
            if ($code -eq 401) {
                Write-Host "Resultado: HTTP 401 -> la clave de Render NO coincide con esta clave."
            } else {
                Write-Host ("Resultado: HTTP " + $code + " -> " + $_.Exception.Message)
            }
            exit 0
        }
        Write-Host ("Intento " + $i + " fallo (posible cold start): " + $_.Exception.Message)
        if ($i -lt 2) { Start-Sleep -Seconds 5 }
    }
}

Write-Host "No se pudo conectar. Repite en unos segundos: Render puede estar despertando."
exit 1
