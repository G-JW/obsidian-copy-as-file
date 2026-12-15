import { spawn } from 'child_process';
import { pathToFileURL } from 'url';
import { join } from 'path';

const mac = `
ObjC.import('AppKit')
function run(paths) {
  const board = $.NSPasteboard.generalPasteboard
  const urls = $.NSMutableArray.alloc.init
  paths.forEach(path => urls.addObject($.NSURL.fileURLWithPath(path)))
  board.clearContents
  if (!board.writeObjects(urls)) throw Error('Cannot write files')
}`;

const windows = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
$json = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String([Console]::In.ReadToEnd()))
$files = New-Object System.Collections.Specialized.StringCollection
foreach ($path in (ConvertFrom-Json -InputObject $json)) { [void]$files.Add($path) }
[System.Windows.Forms.Clipboard]::SetFileDropList($files)`;

export class MissingTool extends Error {}

export function command(paths: string[], platform: string, env: NodeJS.ProcessEnv) {
  if (!paths.length) throw new Error('Empty selection');
  if (platform === 'darwin') {
    return { exe: '/usr/bin/osascript', args: ['-l', 'JavaScript', '-e', mac, ...paths] };
  }
  if (platform === 'win32' && env.SystemRoot) {
    return {
      exe: join(env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
      args: ['-NoProfile', '-NonInteractive', '-STA', '-Command', windows],
      input: Buffer.from(JSON.stringify(paths)).toString('base64')
    };
  }
  if (platform === 'linux') {
    const input = paths.map(path => pathToFileURL(path).href).join('\r\n') + '\r\n';
    if (env.WAYLAND_DISPLAY) return { exe: 'wl-copy', args: ['--type', 'text/uri-list'], input };
    return { exe: 'xclip', args: ['-selection', 'clipboard', '-t', 'text/uri-list', '-i'], input };
  }
  throw new Error('Unsupported platform');
}

export function copyFiles(paths: string[]): Promise<void> {
  const { exe, args, input } = command(paths, process.platform, process.env);
  return new Promise((resolve, reject) => {
    // Linux clipboard owners fork and keep the selection alive after the parent exits.
    const child = spawn(exe, args, {
      stdio: ['pipe', 'ignore', 'ignore'], windowsHide: true, timeout: 15000
    });
    child.on('error', (error: NodeJS.ErrnoException) => {
      reject(error.code === 'ENOENT' && process.platform === 'linux' ? new MissingTool(exe) : error);
    });
    child.on('exit', code => code === 0 ? resolve() : reject(new Error('Clipboard failed')));
    child.stdin.on('error', reject);
    child.stdin.end(input);
  });
}
