#!/usr/bin/env node
/**
 * AsadDevLabs Shopify OS 2.0 Theme — POSIX-Normalized ZIP Exporter
 *
 * Packages ONLY official Shopify theme directories (assets, config, layout,
 * locales, sections, snippets, templates) with strict POSIX forward slashes ('/')
 * so Shopify's Linux theme importer never hits Windows backslash path errors.
 *
 * Usage:
 *   node scripts/export-theme-zip.mjs
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const themeRoot = path.resolve(__dirname, '..');
const distDir = path.join(themeRoot, 'dist');
const outZip = path.join(distDir, 'AsadDevLabs-Shopify-Theme-OS-2.0.zip');

const ALLOWED_TOP_DIRS = new Set([
  'assets',
  'config',
  'layout',
  'locales',
  'sections',
  'snippets',
  'templates',
]);

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}
if (fs.existsSync(outZip)) {
  fs.unlinkSync(outZip);
}

// Collect only official Shopify theme files with strict forward-slash relative paths
const entries = [];
for (const dir of ALLOWED_TOP_DIRS) {
  const fullDir = path.join(themeRoot, dir);
  if (!fs.existsSync(fullDir)) continue;
  const stack = [fullDir];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const dirent of fs.readdirSync(current, { withFileTypes: true })) {
      const fullPath = path.join(current, dirent.name);
      if (dirent.isDirectory()) {
        stack.push(fullPath);
      } else if (dirent.isFile()) {
        const relPosix = path.relative(themeRoot, fullPath).split(path.sep).join('/');
        entries.push({ fullPath, relPosix });
      }
    }
  }
}

entries.sort((a, b) => a.relPosix.localeCompare(b.relPosix));

if (entries.length === 0) {
  console.error('No Shopify theme files found to package.');
  process.exit(1);
}

// Build ZIP using .NET ZipArchive via PowerShell (zero npm dependencies, guaranteed '/' entries)
const manifestPath = path.join(distDir, '.zip-manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify(entries), 'utf8');

const psScript = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$items = Get-Content -Raw -LiteralPath '${manifestPath.replace(/'/g, "''")}' | ConvertFrom-Json
$zip = [System.IO.Compression.ZipFile]::Open('${outZip.replace(/'/g, "''")}', [System.IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($item in $items) {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip,
      $item.fullPath,
      $item.relPosix,
      [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
  }
} finally {
  $zip.Dispose()
}
`;

try {
  execFileSync('powershell', ['-NoProfile', '-Command', psScript], { stdio: 'inherit' });
} finally {
  if (fs.existsSync(manifestPath)) fs.unlinkSync(manifestPath);
}

// Verify zero backslashes and zero portfolio leaks
const verifyScript = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead('${outZip.replace(/'/g, "''")}')
try {
  $bad = @($zip.Entries | Where-Object { $_.FullName -match '\\\\' -or $_.FullName -match '^(demo|preview|scripts)/' })
  Write-Output ("TOTAL_ENTRIES=" + $zip.Entries.Count)
  Write-Output ("BAD_ENTRIES=" + $bad.Count)
} finally {
  $zip.Dispose()
}
`;

const verifyOut = execFileSync('powershell', ['-NoProfile', '-Command', verifyScript], {
  encoding: 'utf8',
});
console.log(`Exported clean Shopify theme ZIP: ${outZip}`);
console.log(verifyOut.trim());
