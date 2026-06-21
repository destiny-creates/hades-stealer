# HADES Infostealer — Full Analysis Repository

![Threat Level](https://img.shields.io/badge/Threat%20Level-CRITICAL-red)
![Platform](https://img.shields.io/badge/Platform-Windows-blue)
![Family](https://img.shields.io/badge/Family-HADES-orange)
![Origin](https://img.shields.io/badge/Origin-Turkish%20Threat%20Actor-yellow)
![Date](https://img.shields.io/badge/Analysis%20Date-2026--06--21-lightgrey)
![Researcher](https://img.shields.io/badge/Researcher-nulled__ash-purple)

Full technical analysis of the **HADES** infostealer — a Turkish-developed
Electron-based credential stealer, Discord injector, QR code sabotager, and
scareware platform distributed as fake game launchers via Discord DMs.

> **Researcher:** nulled_ash | **Date:** 2026-06-21
> **For defensive and research purposes only.**

---

## Repository Contents

```
hades-analysis/
├── README.md                    <- This file
├── ANALYSIS.md                  <- Full technical analysis (585+ lines)
├── REMEDIATION.md               <- Victim step-by-step cleanup guide
└── source/
    ├── README.md                <- Reconstruction methodology + confidence levels
    ├── bootstrap.js             <- Main loader / orchestrator
    ├── c2_client.js             <- C2 communication (11 endpoints + socket.io)
    ├── browser_stealer.js       <- 16 browsers, DPAPI, SQLite, Firefox NSS
    ├── injection.js             <- Discord man-in-browser injection
    ├── qr_corruption.js         <- Discord QR code login sabotage (NEW)
    ├── dpapi_decryptor.js       <- DataDecryptor class, NCrypt, DPAPI, NSS
    ├── encryption.js            <- Full encryption routine map
    ├── http_client.js           <- Internal HTTP client with anti-forensic cleanup
    ├── screenshot.js            <- PowerShell screen capture + base64 upload
    ├── lockdown.js              <- System lockdown (verbatim registry command)
    ├── scareware.js             <- Fullscreen overlay + live operator chat
    ├── anti_vm.js               <- VirtualBox / VMware / KVM detection
    ├── privilege_escalation.js  <- UAC bypass + AdjustTokenPrivileges
    ├── data_packager.js         <- allpassword.txt + logs.zip builder
    └── persistence.js           <- HKCU Run key install / check / remove
```

---

## Quick Summary

| Property | Value |
|----------|-------|
| **Sample** | `RacingSim.exe` (and themed variants) |
| **Size** | 213 MB |
| **Format** | Electron 41.0.3 ASAR application |
| **Payload** | `app.protected.jsc` — Bytenode V8 bytecode (2.3 MB) |
| **Compiled with** | Electron 41.0.3 bundled `node.exe` (Windows) |
| **V8 magic** | `0xC0DE06BA` (Electron-specific, differs from Node.js by `0x32`) |
| **Family** | HADES |
| **Origin** | Turkish threat actor (`altindal` surname, Turkish log strings) |
| **C2** | `https://9khf0p8v2rjw.smtcnaltindal.com` |
| **C2 Registered** | 2026-04-21 (NameCheap, Cloudflare-proxied) |
| **Delivery** | Discord DM — gaming-themed lures |
| **Researcher** | nulled_ash |

---

## Capabilities

| # | Capability | Detail |
|---|-----------|--------|
| 1 | **Browser credential theft** | 16 browsers, DPAPI v10/v20, SQLite, Firefox NSS |
| 2 | **Discord Man-in-Browser injection** | Token, 2FA secret, password interception |
| 3 | **QR code login sabotage** | MutationObserver corrupts QR, forces password entry |
| 4 | **Screenshot capture** | PowerShell + base64 upload to C2 |
| 5 | **System lockdown** | Blocks all browsers, disables Windows key |
| 6 | **Scareware overlay** | Fake BSOD / KERNEL PANIC, live operator chat |
| 7 | **UAC bypass / privilege escalation** | elevate.exe + DuplicateTokenEx + NCrypt |
| 8 | **Anti-VM detection** | VirtualBox, VMware, KVM — intelligence only |
| 9 | **Persistence** | HKCU Run registry key |
| 10 | **Data packaging** | logs.zip + allpassword.txt exfiltration |

> **Capability #3 (QR code sabotage) was not previously documented in any
> public analysis.** Discovered by nulled_ash via V8 bytecode constant pool
> extraction on 2026-06-21.

---

## Bytecode Forensics — Key Findings

The JSC payload uses a compilation environment fingerprint that blocks
loading on all standard Node.js runtimes:

| Runtime | V8 Magic | VerHash | Loads JSC? |
|---------|----------|---------|------------|
| Node.js 24.14.0 | `0xC0DE0688` | `0xDC338CFA` | NO |
| Node.js 24.16.0 | `0xC0DE0688` | `0xDC338CFA` | NO |
| **Electron 41.0.3 Windows** | **`0xC0DE06BA`** | **`0x03ED2188`** | **YES** |

Despite this, extensive static extraction yielded:

- **11,528** unique constant pool strings extracted
- **37** literal JS source fragments recovered verbatim
- **65.1%** of bytecode payload matches V8 Ignition opcodes
- **1,969** function boundaries identified
- **10** distinct capabilities mapped
- **1** previously unknown capability discovered (QR sabotage)

---

## C2 API Endpoints (recovered verbatim from bytecode)

```
POST /api/v1/exfiltrations/submit
POST /api/v1/passwords/report
POST /api/v1/capture/submit
POST /api/v1/anti-vm/report
POST /api/v1/discord/clients/register
POST /api/v1/discord/tokens/report
POST /api/v1/discord/friends/report
POST /api/v1/discord/injection/tokens/capture
POST /api/v1/discord/injection/credentials/capture
POST /api/v1/discord/injection/credentials/password-change
POST /api/v1/discord/injection/2fa/capture
```

---

## Key IOCs

### Domains
```
smtcnaltindal.com
9khf0p8v2rjw.smtcnaltindal.com
```

### IPs (Cloudflare proxy)
```
104.21.26.183
172.67.138.87
```

### Host Artifacts
```
%TEMP%\hades_error.log
%TEMP%\hades_logs / logs.zip
%TEMP%\allpassword.txt
elevate.exe  (same directory as dropper)
app.protected.jsc  (V8 magic BA 06 DE C0)
```

### Registry
```
HKCU\...\CurrentVersion\Run                          (persistence)
HKCU\...\Policies\Explorer\DisallowRun              (browser block)
HKLM\...\Keyboard Layout\Scancode Map                (Windows key disable)
HKCU\...\Explorer\Advanced\HideIcons = 1            (desktop hidden)
```

### Detection Strings
```
hades_error.log
hades_logs
__patched
corruptQR
qrCodeContainer
Loader baslatildi
SOHBET: Yeni mesaj geldi
Setting up NSS for Firefox:
Initializing DiscordDataExtractor...
9khf0p8v2rjw
/api/v1/discord/injection
allpassword.txt
discord_desktop_core
DataDecryptor
```

---

## YARA Rule

```yara
rule HADES_Infostealer {
    meta:
        author       = "nulled_ash"
        date         = "2026-06-21"
        description  = "Detects HADES Turkish infostealer (Electron 41 / Bytenode)"
        threat_level = 10
        tlp          = "WHITE"

    strings:
        $domain1   = "smtcnaltindal.com" ascii wide
        $domain2   = "9khf0p8v2rjw" ascii wide
        $logfile   = "hades_error.log" ascii wide
        $logfile2  = "hades_logs" ascii wide
        $marker    = "__patched" ascii wide
        $qr1       = "corruptQR" ascii wide
        $qr2       = "qrCodeContainer" ascii wide
        $discord   = "discord_desktop_core" ascii wide
        $turkish1  = "Loader baslatildi" ascii wide
        $turkish2  = "Yeni mesaj geldi" ascii wide
        $api1      = "/api/v1/discord/injection" ascii wide
        $api2      = "/api/v1/exfiltrations/submit" ascii wide
        $api3      = "/api/v1/passwords/report" ascii wide
        $api4      = "/api/v1/anti-vm/report" ascii wide
        $pwfile    = "allpassword.txt" ascii wide
        $class     = "DataDecryptor" ascii wide
        $jsc_magic = { BA 06 DE C0 }

    condition:
        uint16(0) == 0x5A4D and
        (
            ($jsc_magic and 2 of ($api*))
            or ($domain1 and any of ($turkish*))
            or ($marker and $discord)
            or ($qr1 and $qr2)
            or 3 of ($api*)
            or ($logfile and $marker)
        )
}
```

---

## MITRE ATT&CK

| ID | Technique | Usage |
|----|-----------|-------|
| T1566.003 | Phishing via Service | Discord DM delivery |
| T1204.002 | User Execution: Malicious File | Fake game exe |
| T1547.001 | Registry Run Keys | HKCU Run persistence |
| T1548.002 | Bypass UAC | elevate.exe + DuplicateTokenEx |
| T1027 | Obfuscated Files | Bytenode Electron V8 bytecode |
| T1070 | Indicator Removal | unlinkSync on temp response files |
| T1497.001 | Virtualization/Sandbox Evasion | Registry + driver VM checks |
| T1555.003 | Credentials from Web Browsers | DPAPI v10/v20 + NSS + SQLite |
| T1539 | Steal Web Session Cookie | Browser + Discord cookie exfil |
| T1056 | Input Capture | Discord auth/login body intercept |
| T1113 | Screen Capture | PowerShell screenshot |
| T1005 | Data from Local System | Browser DBs, leveldb |
| T1071.001 | Application Layer Protocol | HTTPS + socket.io C2 |
| T1041 | Exfiltration Over C2 Channel | POST REST API |
| T1490 | Inhibit System Recovery | Browser block + key remap |
| T1491 | Defacement | QR code corruption |

---

## Abuse Reporting

| Target | Contact |
|--------|---------|
| Domain registrar (NameCheap) | `abuse@namecheap.com` |
| DNS/proxy (Cloudflare) | `abuse@cloudflare.com` |
| Discord (injection + QR attack) | `security@discord.com` |

---

## Analysis Tools Used

| Tool | Purpose |
|------|---------|
| `asar` | Extract Electron ASAR archive |
| `strings` / `grep` | Raw string extraction from V8 bytecode |
| `python3` | Binary analysis, hex inspection, opcode frequency |
| `whois` / `dig` | C2 domain attribution |
| `xxd` | Bytecode header analysis |
| Custom opcode scanner | V8 Ignition bytecode frequency mapping |
| Custom constant pool extractor | 11,528 string extraction from JSC payload |

---

*All analysis performed in an isolated lab environment.*
*No connections were made to the C2 infrastructure during analysis.*
*Source files are reconstructions for research purposes — not decompiled originals.*

**Researcher: nulled_ash | 2026-06-21**
