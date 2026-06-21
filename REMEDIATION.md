# HADES Infostealer — Victim Remediation Guide

> **Researcher:** nulled_ash | **Analysis Date:** 2026-06-21
> **Sample:** `RacingSim.exe` and themed variants | **Family:** HADES
> Electron-based infostealer targeting Windows users via Discord DM game launchers

---

## Before You Begin — Critical Warning

**Assume ALL passwords, cookies, and session tokens stored in your browser
have been stolen.** The malware exfiltrated your data to a remote server the
moment it ran. Cleanup removes it from your device — it does **not** undo
data already sent. Change all credentials regardless.

The fullscreen error screen (CRITICAL SYSTEM FAILURE, KERNEL PANIC, government
seizure warnings) is **fake**. It is a scareware overlay. No government has
seized your data. The threats on screen are lies designed to panic you.

> **NEW — QR Code Warning:** This malware actively **corrupts Discord's QR
> code login**. If you noticed the QR code was blurry, broken, or overlaid
> with a dark box when you last tried to log in to Discord on the desktop app,
> you were targeted by this specific attack. Your password was intercepted
> when you typed it instead of scanning.

---

## Phase 1 — Regain Control of Your System

The malware locks down your PC on first run. Follow these steps to break the
lockdown before anything else.

### 1.1 Open Task Manager

The Windows key may be remapped or disabled by the malware. Use:

- `Ctrl + Shift + Esc` — opens Task Manager directly
- `Ctrl + Alt + Delete` then click Task Manager
- Right-click the taskbar then click Task Manager

### 1.2 Kill the Malware Process

In Task Manager under Processes, find and **End Task** on:

- `RacingSim.exe` (or whatever fake app name you ran)
- `electron.exe` running from `%TEMP%`, `Downloads`, or `AppData`
- Any unfamiliar process with high CPU or network usage from an unknown path

### 1.3 Re-enable Your Browsers

The malware blocked Chrome, Firefox, Edge, Opera, and Brave via the Windows
`DisallowRun` registry policy. Save the following as `fix_lockdown.reg` and
double-click it:

```reg
Windows Registry Editor Version 5.00

[-HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Policies\Explorer\DisallowRun]

[HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Policies\Explorer]
"DisallowRun"=-
"NoViewContextMenu"=-
"NoWinKeys"=-
"NoSetTaskbar"=-
"NoTrayItemsDisplay"=-

[HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced]
"HideIcons"=dword:00000000
```

### 1.4 Restore the Windows Key

The malware remapped the Windows key via a `Scancode Map` registry value.
Save the following as a separate `.reg` file and double-click it, then
**restart your computer**:

```reg
Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\System\CurrentControlSet\Control\Keyboard Layout]
"Scancode Map"=-
```

### 1.5 Restore Desktop and Right-Click

After applying the registry fixes above:

- Open Task Manager, find Windows Explorer, click Restart
- Right-click the desktop, click View, tick Show desktop icons

---

## Phase 2 — Remove the Malware

### 2.1 Delete Malware Files

| Location | What to Delete |
|----------|----------------|
| Downloads or wherever you ran it | The original `.exe` and its entire folder |
| `%TEMP%` | `hades_error.log`, `hades_logs`, `logs.zip`, `allpassword.txt` |
| Same folder as the exe | `elevate.exe`, `datavault-win.exe` |

To open `%TEMP%`: press `Win+R`, type `%TEMP%`, press Enter.

### 2.2 Remove Startup Persistence

The malware added itself to run on every boot:

1. Press `Win+R`, type `regedit`, press Enter
2. Navigate to `HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Run`
3. Delete any entry pointing to the malware file or an unknown executable path
4. Also check Task Manager under the Startup tab and disable anything unfamiliar

### 2.3 Run a Full Antivirus Scan

- **Windows Defender:** Start, Windows Security, Virus and threat protection,
  Full scan
- **Malwarebytes Free** downloaded from a clean device if needed

---

## Phase 3 — Secure Discord (Critical)

This malware performs two distinct attacks on Discord:

1. **Injection** — it patches the Discord desktop app to intercept all API
   traffic and steal your session token, password, and 2FA secrets
2. **QR sabotage** — it corrupts the QR code login widget so you are forced
   to type your password, which it then captures

You must fully reinstall Discord. A partial reinstall is not sufficient.

### 3.1 Fully Uninstall Discord

1. Control Panel, Uninstall a program, Discord, Uninstall
2. After uninstalling, manually delete:
   - `%APPDATA%\Discord`
   - `%LOCALAPPDATA%\Discord`
3. Open `%APPDATA%` via Run dialog and delete the Discord folder
4. Open `%LOCALAPPDATA%` via Run dialog and delete the Discord folder

### 3.2 Change Your Discord Password

Do this from a **completely separate device** (phone or another computer)
BEFORE reinstalling Discord on the infected machine:

1. Go to `discord.com` in a web browser
2. Log in, go to User Settings, My Account, Change Password
3. Use a long unique password you have never used before

### 3.3 Revoke All Discord Sessions

User Settings, Privacy and Safety, scroll to Where you are logged in,
click **Log Out All Known Devices**.

This invalidates all stolen session tokens immediately.

### 3.4 Check If Your 2FA Was Compromised

The malware captures your 2FA TOTP secret **at the moment you set it up**.
If 2FA was active or being set up when the malware ran:

1. User Settings, My Account, Two-Factor Authentication, Remove 2FA
2. Re-enroll 2FA by scanning the new QR code from a **clean device only**
3. Never scan a Discord QR code on the same machine that was infected until
   you have completed the full reinstall in step 3.5

### 3.5 Reinstall Discord

Only after completing steps 3.1 through 3.4. Download a fresh installer
from the official Discord website.

---

## Phase 4 — Secure Your Browsers and Accounts

### 4.1 Sign Out of All Browsers on All Devices

For each browser you use, go to account settings and revoke all active
sessions on all devices.

### 4.2 Clear All Saved Browser Data

Press `Ctrl + Shift + Delete` in each browser:

- Passwords — YES, delete all
- Cookies and site data — YES, delete all
- Autofill and form data — YES, delete all
- Browsing history — YES, delete all
- Time range — All time

### 4.3 Change Every Password — Priority Order

The malware compiled every saved password into a file and uploaded it.
Change passwords in this order:

1. **Email accounts** (Gmail, Outlook, iCloud) — controls password resets
   for everything else
2. **Banking and financial accounts** — contact your bank directly if you
   see suspicious transactions
3. **Cryptocurrency wallets** — move funds to a new wallet address immediately
   if any crypto wallets were on this machine
4. **Social media** — Instagram, Twitter/X, TikTok, Snapchat, Facebook
5. **Gaming accounts** — Steam, Epic, Roblox, Battle.net, EA
6. **Shopping and payment** — Amazon, PayPal, eBay
7. **Everything else** where you had a saved password or active session

Use a password manager (Bitwarden, 1Password) to generate and store a
unique password per site going forward.

### 4.4 Enable 2FA on All Important Accounts

Use an authenticator app such as Google Authenticator, Authy, or Microsoft
Authenticator rather than SMS where possible. Enable on email, banking,
Discord, Steam, and social media at minimum.

### 4.5 Report Compromised Credit Cards

The malware executed this SQL query against your browser database:

```sql
SELECT card_number_encrypted, name_on_card, expiration_month,
       expiration_year FROM credit_cards
```

If you had any credit or debit cards saved in Chrome, Edge, Brave, Firefox,
or any other browser:

- Contact your bank or card issuer to report possible compromise
- Request a new card number
- Monitor statements for unauthorized charges

---

## Phase 5 — Check for Ongoing Attacker Access

### 5.1 Review Active Sessions on Key Platforms

| Platform | Where to Check |
|----------|----------------|
| Google | myaccount.google.com, Security, Recent security activity |
| Microsoft | account.microsoft.com, Security, View my activity |
| Steam | steamcommunity.com, Account Details, Recent account activity |
| Discord | Done in Phase 3 |

### 5.2 Check Email Forwarding Rules

Attackers sometimes add email forwarding rules to silently receive copies
of your email even after you change your password:

- **Gmail:** Settings, See all settings, Forwarding and POP/IMAP tab
- **Outlook:** Settings, Mail, Forwarding
- Delete any forwarding addresses or filter rules you did not create

### 5.3 Alert Your Discord Contacts

The malware extracted your full Discord friends list and uploaded it to the
attacker's server. Your contacts may receive follow-up scam messages
pretending to be from you. Send a message to your friends explaining your
account was compromised and to ignore any unusual links or requests they
received.

---

## Phase 6 — Verify Cleanup and Harden

### 6.1 Confirm the Malware Is Gone

- Search your entire PC for `hades_error.log` — should not exist anywhere
- Search for the original exe filename — should not exist anywhere
- Task Manager shows no unknown processes with high CPU or network usage
- Task Manager Startup tab shows no unfamiliar entries
- The Discord `discord_desktop_core` module should be restored by the fresh
  Discord install in Phase 3

### 6.2 Consider a Full Windows Reinstall

If you are not confident the malware is fully removed, or if banking,
work email, or cryptocurrency accounts were at risk, the safest option is:

1. Back up personal files only — documents, photos, not executables
2. Settings, Recovery, Reset this PC, Remove everything
3. Reinstall all apps from official sources only
4. Restore personal data files, not programs

### 6.3 Prevention Going Forward

- Never run `.exe` files received via Discord DM, from strangers, or from
  unofficial websites regardless of how legitimate they look
- Never run game cheats, cracked software, or game launchers sent by people
  you met online even if you have spoken to them for weeks
- Keep Windows Defender enabled and updated at all times
- Use a password manager and do not save passwords inside browsers
- Enable 2FA using an authenticator app on every account that supports it
- Verify that games and software come from Steam, Epic, or official websites
- If a Discord QR code ever appears broken, blurry, or covered — do not
  attempt to log in on that machine and investigate immediately

---

## Remediation Checklist

```
PHASE 1 — REGAIN CONTROL
[ ] Kill malware process in Task Manager
[ ] Apply fix_lockdown.reg to re-enable browsers
[ ] Remove Scancode Map reg value, restart to restore Windows key
[ ] Restart Windows Explorer

PHASE 2 — REMOVE MALWARE
[ ] Delete malware executable and its folder
[ ] Delete %TEMP%\hades_error.log and hades_logs
[ ] Remove Run registry persistence entry
[ ] Run full antivirus scan

PHASE 3 — DISCORD (TWO ATTACKS — INJECTION + QR SABOTAGE)
[ ] Fully uninstall Discord and delete both AppData folders
[ ] Change Discord password from a clean separate device
[ ] Log out all sessions to revoke all stolen tokens
[ ] Remove and re-enroll 2FA if it was active during infection
[ ] Reinstall Discord from official website only

PHASE 4 — ACCOUNTS AND BROWSERS
[ ] Sign out of all browsers on all devices
[ ] Clear all saved passwords, cookies, autofill data (All time)
[ ] Change every password starting with email
[ ] Enable 2FA on all accounts using authenticator app
[ ] Report any saved credit or debit cards to your bank

PHASE 5 — ONGOING ACCESS CHECK
[ ] Review active sessions on Google, Microsoft, Steam, Discord
[ ] Check email accounts for forwarding rules you did not create
[ ] Warn Discord contacts about follow-up scam messages

PHASE 6 — VERIFY AND HARDEN
[ ] Confirm hades_error.log does not exist anywhere on the machine
[ ] No unknown startup entries remain
[ ] Full Windows reinstall if uncertain
[ ] Never run unknown executables again
[ ] If Discord QR ever looks broken or covered — do not log in, investigate
```

---

## Technical IOCs for IT and Security Teams

| Type | Value |
|------|-------|
| Domain | `smtcnaltindal.com` |
| C2 subdomain | `9khf0p8v2rjw.smtcnaltindal.com` |
| IP | `104.21.26.183` (Cloudflare) |
| IP | `172.67.138.87` (Cloudflare) |
| File | `%TEMP%\hades_error.log` |
| File | `%TEMP%\hades_logs` / `logs.zip` |
| File | `%TEMP%\allpassword.txt` |
| Registry | `HKCU\...\Policies\Explorer\DisallowRun` (entries 1-6 = browser exes) |
| Registry | `HKLM\...\Keyboard Layout\Scancode Map` = `000...005BE0...005CE0...` |
| String | `__patched` in Discord renderer memory |
| String | `Loader baslatildi` in any process |
| String | `corruptQR` — QR sabotage function |
| String | `qrCodeContainer` — QR DOM selector |

**Abuse reporting:**
- NameCheap (domain registrar): `abuse@namecheap.com`
- Cloudflare (DNS/proxy): `abuse@cloudflare.com`
- Discord Security (injection + QR attack): `security@discord.com`

---

*Analysis by nulled_ash | 2026-06-21*
*Full technical report and reconstructed source code available in this repository.*
