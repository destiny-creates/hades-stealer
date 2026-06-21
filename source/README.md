# HADES Infostealer — Reconstructed Source Modules

> **Researcher:** nulled_ash
> **Analysis Date:** 2026-06-21
> **For security research purposes only.**

These files were reconstructed via static analysis of the V8 bytecode payload
`app.protected.jsc`. The original JavaScript source is not directly recoverable
from Bytenode JSC format. These reconstructions reflect observed behavior,
extracted constant pool strings, recovered JS source fragments, and API
patterns — with high behavioral fidelity.

---

## Reconstruction Methodology

1. Extracted the ASAR archive from `RacingSim.exe` using `asar extract`
2. Located `app.protected.jsc` (2.3MB Bytenode V8 bytecode)
3. Identified V8 magic: `0xC0DE06BA` — confirmed as **Electron 41.0.3 Windows**
   specific build (NOT standalone Node.js — differs by `0x32` from upstream)
4. Confirmed compilation environment by comparing against Node 24.14.0 and
   24.16.0 — both produce `0xC0DE0688` / `0xDC338CFA`, neither matches
5. Ran opcode frequency analysis: **65.1% recognizable V8 Ignition opcodes**,
   **1,969 function boundaries** detected via Return opcode
6. Extracted **11,528 unique constant pool strings** from raw bytecode payload
7. Recovered **37 literal JS source fragments** verbatim from constant pool
8. Correlated all findings to map 10 distinct malware capabilities
9. Discovered previously undocumented **QR code login sabotage** capability
   via `MutationObserver` + `BrowserWindow.prototype.loadURL` hook

---

## Module Map

| File | Capability | Confidence | Basis |
|------|-----------|------------|-------|
| `bootstrap.js` | Loader / Orchestrator | MEDIUM | Log message sequence |
| `c2_client.js` | C2 Communication | HIGH | All 11 endpoints verbatim |
| `browser_stealer.js` | Credential Theft | HIGH | SQL, file paths, browser names verbatim |
| `injection.js` | Discord Injection | HIGH | JS source fragments verbatim |
| `qr_corruption.js` | QR Code Sabotage | HIGH | DOM selectors + hook verbatim |
| `encryption.js` | Encryption Routines | MEDIUM | API names + flow inferred |
| `dpapi_decryptor.js` | DPAPI / NCrypt / NSS | HIGH | Class name, method names, WinAPI calls verbatim |
| `http_client.js` | Internal HTTP Client | HIGH | JS source fragment verbatim |
| `screenshot.js` | Screen Capture | HIGH | PowerShell fragments verbatim |
| `lockdown.js` | System Lockdown | HIGH | Full registry command verbatim |
| `scareware.js` | Scareware UI | MEDIUM | UI behavior observed, themes extracted |
| `anti_vm.js` | Anti-VM Detection | HIGH | Registry keys + driver names verbatim |
| `privilege_escalation.js` | Privilege Escalation | MEDIUM | API names extracted, flow inferred |
| `data_packager.js` | Data Packaging | HIGH | File names + PowerShell cmdlet verbatim |
| `persistence.js` | Persistence | MEDIUM | Run key confirmed, value name inferred |

---

## Key Discoveries

### QR Code Login Sabotage (NEW — not previously documented)
Discovered by nulled_ash via bytecode constant pool extraction.
The malware hooks `BrowserWindow.prototype.loadURL` to inject a script that:
- Finds `div[class*="qrCodeContainer"] svg` in the Discord DOM
- Corrupts all SVG `<path>` elements making the QR unreadable
- Uses `MutationObserver` to re-corrupt on Discord DOM re-renders
- Forces victims to type their password (which is then intercepted)

### Compilation Environment
JSC was compiled with the `node.exe` bundled inside **Electron 41.0.3 Windows**,
not standalone Node.js. This makes the bytecode incompatible with all Linux
Node runtimes and resistant to standard decompilation approaches.

| Runtime | Magic | VerHash |
|---------|-------|---------|
| Standalone Node 24.14.0 | `0xC0DE0688` | `0xDC338CFA` |
| Standalone Node 24.16.0 | `0xC0DE0688` | `0xDC338CFA` |
| **Electron 41.0.3 Windows** | **`0xC0DE06BA`** | **`0x03ED2188`** |

### DataDecryptor Class (recovered from constant pool)
Class name, method names, and all Windows API calls recovered verbatim:
- Class: `DataDecryptor`
- Methods: `decryptAndSave`, `fetchMasterKey`, `decryptToken`
- APIs: `NCryptOpenStorageProvider`, `NCryptOpenKey`, `NCryptDecrypt`,
  `NCryptFreeObject`, `CryptUnprotectData`, `PK11SDR_Decrypt`
- FFI: `koffi` library used to call `ncrypt.dll`, `crypt32.dll`, `nss3.dll`
- Firefox NSS function signature recovered verbatim:
  `int PK11SDR_Decrypt(SECItem *data, SECItem *result, void *cx)`

### Internal HTTP Client (anti-forensic)
A custom http/https wrapper writes C2 responses to temp files then
calls `fs.unlinkSync()` to delete them immediately — anti-forensic
cleanup to avoid leaving response data on disk.

---

## What Requires Dynamic Analysis

The following could not be recovered statically and require running the
malware in a monitored Windows environment:

- `x-license-key` C2 authentication token value
- `seco-file` encryption key (operator config)
- Persistence Run key value name
- Additional C2 domains loaded from runtime config
- Complete `corruptQR()` function body
- Full function and variable names throughout

**Recommended:** Windows 10 x64, Frida + Procmon + Wireshark with
`SSLKEYLOGFILE` for SSL decryption. Anti-VM detection is intelligence-only
and does not halt execution.

---

*Researcher: nulled_ash | 2026-06-21*
