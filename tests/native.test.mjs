// Run only on disposable CI desktops. This test replaces their clipboard.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { copyFiles } from '../src/clipboard.ts';

test('CI desktop returns both file references', {
  skip: process.env.GITHUB_ACTIONS !== 'true' || process.platform === 'darwin'
}, async () => {
  const paths = ['manifest.json', 'main.js'].map(name => resolve(name));
  await copyFiles(paths);
  if (process.platform === 'win32') {
    const data = execFileSync('powershell.exe', ['-NoProfile','-STA','-Command',
      'Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Clipboard]::GetFileDropList() | ConvertTo-Json']);
    assert.deepEqual(JSON.parse(data), paths);
  } else {
    const data = execFileSync('xclip', ['-selection','clipboard','-o','-t','text/uri-list']);
    assert.deepEqual(data.toString().trim().split('\r\n'), paths.map(path => pathToFileURL(path).href));
  }
});
