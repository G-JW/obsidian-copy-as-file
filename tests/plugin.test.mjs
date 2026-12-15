import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { command } from '../src/clipboard.ts';

const paths = ["/tmp/中文 'a' 😃 #%.md", '/tmp/$(echo hi)\n.pdf'];
test('Linux URI lists encode names and separate files', {skip: process.platform === 'win32'}, () => {
  const x = command(paths, 'linux', {});
  assert.equal(x.exe, 'xclip');
  assert.equal(x.input, "file:///tmp/%E4%B8%AD%E6%96%87%20'a'%20%F0%9F%98%83%20%23%25.md\r\nfile:///tmp/$(echo%20hi)%0A.pdf\r\n");
  assert.equal(command(paths, 'linux', { WAYLAND_DISPLAY:'wayland-0' }).exe, 'wl-copy');
});
test('paths stay outside scripts', () => {
  const win = command(paths, 'win32', { SystemRoot: 'C:\\Windows' });
  assert.deepEqual(JSON.parse(Buffer.from(win.input, 'base64')), paths);
  assert.ok(!win.args.join(' ').includes(paths[0]));
  assert.deepEqual(command(paths, 'darwin', {}).args.slice(4), paths);
  assert.throws(() => command([], 'linux', {}));
});
test('macOS reads back file URLs from a unique pasteboard', { skip: process.platform !== 'darwin' }, () => {
  const {exe,args} = command(paths, 'darwin', {});
  args[3] = args[3].replace('generalPasteboard','pasteboardWithUniqueName')
    .replace(/}\s*$/, `
      const items = board.pasteboardItems
      const result = paths.map((_,i) => ObjC.unwrap($.NSURL.URLWithString(items.objectAtIndex(i).stringForType($.NSPasteboardTypeFileURL)).path))
      board.releaseGlobally
      return JSON.stringify(result)
    }`);
  assert.deepEqual(JSON.parse(execFileSync(exe,args)),paths);
});
test('bundle registers scoped menus and a single active-file command', () => {
  const events = {}, commands = [], items = [];
  class TFile {}
  class Plugin {
    registerEvent() {}
    addCommand(c) { commands.push(c); }
  }
  let active = null;
  const module = {};
  runInNewContext(readFileSync('main.js','utf8'), {module, require: name =>
    name === 'obsidian' ? {Plugin, TFile, getLanguage: ()=>'zh'} : {}});
  const plugin = new module.exports.default();
  plugin.app = {workspace: {on: (k,v)=>events[k]=v, getActiveFile:()=>active}};
  plugin.onload();
  const menu = {addItem(fn) { fn({setTitle(t){items.push(t);return this},setIcon(){return this},onClick(){}}); }};
  const f = new TFile();
  events['file-menu'](menu,{},'file-explorer-context-menu');
  events['file-menu'](menu,f,'link-context-menu');
  events['files-menu'](menu,[f,{}],'file-explorer-context-menu');
  assert.equal(items.length,0);
  events['file-menu'](menu,f,'file-explorer-context-menu');
  events['files-menu'](menu,[f,f],'file-explorer-context-menu');
  assert.deepEqual(items,['复制文件','复制文件']);
  assert.equal(commands.length,1);
  assert.equal(commands[0].hotkeys,undefined);
  assert.equal(commands[0].checkCallback(true),false);
  active = f;
  assert.equal(commands[0].checkCallback(true),true);
});
