import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { EventEmitter } from 'node:events';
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
async function setup(data = null, mac = true) {
  const handlers = {}, saved = [], controls = {}, writes = [];
  class Setting {
    setName() { return this; }
    setDesc() { return this; }
    addDropdown(fn) { fn(this); return this; }
    addToggle(fn) { fn(this); return this; }
    addOption() { return this; }
    setValue(value) { this.type = typeof value; return this; }
    onChange(cb) { controls[this.type] = cb; }
  }
  class FileSystemAdapter { getFullPath(path) { return path; } }
  class PluginSettingTab { containerEl = {empty(){}}; }
  const events = {}, commands = [], items = [];
  class TFile {}
  class Plugin {
    registerEvent() {}
    registerDomEvent(_, type, fn) { handlers[type] = fn; }
    loadData() { return data; }
    saveData(value) { saved.push({...value}); }
    addSettingTab(tab) { tab.display(); }
    addCommand(c) { commands.push(c); }
  }
  const workspace = {on: (k,v)=>events[k]=v, getActiveFile:()=>workspace.active};
  const childProcess = {
    spawn(exe, args) {
      writes.push(...args.slice(4));
      const child = new EventEmitter();
      child.stdin = new EventEmitter();
      child.stdin.end = () => child.emit('exit', 0);
      return child;
    }
  };
  const module = {};
  runInNewContext(readFileSync('main.js','utf8'), {module, window:{}, process:{platform:'darwin',env:{}}, require: name =>
    name === 'obsidian' ? {Plugin, PluginSettingTab, Setting, FileSystemAdapter, Notice: class {},
      Platform:{isMacOS:mac}, TFile, getLanguage: ()=>'zh'} : name === 'child_process' ? childProcess : {}});
  const plugin = new module.exports.default();
  plugin.app = {workspace, vault:{adapter:new FileSystemAdapter()}};
  await plugin.onload();
  const menu = {addItem(fn) {
    const item = {
      setTitle(title) { this.title = title; return this; },
      setSection(section) { this.section = section; return this; },
      setIcon() { return this; },
      onClick() {}
    };
    fn(item);
    items.push([item.title, item.section]);
  }};
  return {events, commands, items, menu, workspace, TFile, controls, saved, handlers, writes};
}
test('bundle registers scoped menus and a single active-file command', async () => {
  const {events, commands, items, menu, workspace, TFile} = await setup();
  const f = new TFile();
  events['file-menu'](menu,{},'file-explorer-context-menu');
  events['file-menu'](menu,f,'link-context-menu');
  events['files-menu'](menu,[f,{}],'file-explorer-context-menu');
  assert.equal(items.length,0);
  events['file-menu'](menu,f,'file-explorer-context-menu');
  events['files-menu'](menu,[f,f],'file-explorer-context-menu');
  assert.deepEqual(items,[['复制文件','info'],['复制文件','info']]);
  assert.equal(commands.length,1);
  assert.equal(commands[0].hotkeys,undefined);
  assert.equal(commands[0].checkCallback(true),false);
  workspace.active = f;
  assert.equal(commands[0].checkCallback(true),true);
});
test('menu position changes immediately and survives reload', async () => {
  const {events, menu, items, controls, saved, TFile} = await setup({position:'invalid'});
  const open = () => events['file-menu'](menu,new TFile(),'file-explorer');
  open();
  for (const position of ['action','system','plugins']) {
    await controls.string(position);
    open();
  }
  assert.deepEqual(items.map(x=>x[1]), ['info','action','system','']);
  await controls.boolean(false);
  const next = await setup(saved.at(-1));
  next.events['files-menu'](next.menu,[new next.TFile()],'file-explorer');
  assert.equal(next.items[0][1],'');
  next.handlers.keydown({get key(){throw new Error('disabled')}});
});
for (const mac of [true,false]) test(mac ? 'Explorer Command+C' : 'Explorer Ctrl+C', async () => {
  const {handlers, workspace,TFile,writes} = await setup(null, mac);
  let blocked = 0;
  const target = {closest:()=>null};
  const doc = {activeElement:target, body:target, querySelector:()=>null, getSelection:()=>null};
  const view = {containerEl:{ownerDocument:doc,contains:()=>false}, getViewType:()=> 'file-explorer'};
  const key = (extra={}) => handlers.keydown({key:'c',metaKey:mac,ctrlKey:!mac,target,
    preventDefault(){blocked++},stopPropagation(){},...extra});
  const rows = ['中文.md','a b.pdf'].map(path=>({file:Object.assign(new TFile(),{path})}));
  key();
  workspace.activeLeaf = {view};
  key();
  view.tree = {getSelectedItems:()=>rows};
  for(const prop of ['shiftKey','altKey','repeat','isComposing','defaultPrevented']) key({[prop]:true});
  key({ctrlKey:mac,metaKey:!mac});
  key({key:'v'});
  view.getViewType = ()=>'markdown';
  key();
  view.getViewType = ()=>'file-explorer';
  target.closest = ()=>target;
  key();
  target.closest = ()=>null;
  doc.getSelection = ()=>'text';
  key();
  doc.getSelection = ()=>null;
  doc.querySelector = ()=>target;
  key();
  doc.querySelector = ()=>null;
  rows.push({file:{}});
  key();
  rows.pop();
  assert.equal(blocked,0);
  key();
  assert.equal(blocked,1);
  assert.deepEqual(writes,['中文.md','a b.pdf']);
});
