import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const bundle = readFileSync('main.js', 'utf8');

async function phone({ios = true, preferShare = false, native = true} = {}) {
  const notices = [], opened = [], reads = [], writes = [], shares = [], events = {};
  const controls = {};
  class TFile {
    constructor(name, size = 4) {
      Object.assign(this, {name, extension:name.split('.').pop(), path:'笔记/'+name, stat:{size, mtime:123456}});
    }
  }
  class Plugin {
    loadData() { return {preferShare}; }
    saveData(data) { controls.saved = {...data}; }
    addSettingTab(tab) { tab.display(); }
    addCommand(command) { controls.command = command; }
    registerEvent() {}
    registerDomEvent() { assert.fail('desktop keyboard enabled'); }
  }
  class PluginSettingTab { containerEl = {empty(){}}; }
  class Setting {
    setName(label) { this.label = label; return this; }
    setDesc() { return this; }
    addDropdown() {}
    addToggle(fn) { fn(this); }
    setValue(value) { controls.initial = value; return this; }
    onChange(callback) { controls[this.label] = callback; }
  }
  class ClipboardItem {
    static supports(type) { return type === 'image/png'; }
    constructor(data, opts) { this.data = data; this.style = opts.presentationStyle; }
  }
  const navigator = {
    clipboard: {async write([item]) {
      const [type, data] = Object.entries(item.data)[0];
      writes.push({type, style:item.style, file:await data});
    }},
    canShare: () => true,
    share: async ({files}) => shares.push(Array.from(files))
  };
  const app = {
    vault: {
      adapter: native ? {open: async path => opened.push(path)} : {},
      readBinary: async f => { reads.push(f.name); return new Uint8Array([0,1,2,255]).buffer; }
    },
    workspace: {on:(key,fn)=>events[key]=fn,getActiveFile:()=>controls.active}
  };
  const module = {};
  const sandbox = {module, navigator, File, ClipboardItem, require(id) {
    assert.equal(id, 'obsidian', 'mobile bundle must never load Node modules');
    return {Platform:{isMobile:true,isIosApp:ios,isAndroidApp:!ios},Plugin,PluginSettingTab,Setting,TFile,
      getLanguage:()=> 'en', Notice:class {constructor(message){notices.push(message)}}};
  }};
  runInNewContext(bundle, sandbox);
  const plugin = new module.exports.default();
  plugin.app = app;
  await plugin.onload();
  const menu = {addItem(fn) {
    fn({setTitle(label){controls.title=label;return this},setSection(){return this},
      setIcon(){return this},onClick(cb){controls.click=cb}});
  }};
  const select = (...files) => {
    delete controls.click;
    events[files.length === 1 ? 'file-menu' : 'files-menu'](menu,files.length === 1 ? files[0] : files,'file-explorer-context-menu');
    return controls.click?.();
  };
  return {notices, opened, reads, writes, shares, controls, sandbox, app, select, TFile};
}

for (const ios of [true,false]) test((ios?'iOS':'Android')+' runtime without Node, exact file bytes and share preference', async () => {
  const p = await phone({ios});
  const file = new p.TFile('会议 #1.PNG');
  assert.equal(p.controls.initial,false);
  await p.select(file);
  assert.equal(p.controls.title,'Copy or share file');
  const [result] = p.writes;
  assert.equal(result.type,'image/png');
  assert.equal(result.style,'attachment');
  assert.equal(result.file.name,file.name);
  assert.deepEqual([...new Uint8Array(await result.file.arrayBuffer())],[0,1,2,255]);
  assert.deepEqual(p.notices,['Image copied']);
  await p.controls['Always use the share sheet'](true);
  assert.equal(p.controls.saved.preferShare,true);
  await p.select(file);
  assert.deepEqual(p.opened,[file.path]);
  assert.equal(p.reads.length,1);
  assert.equal(p.writes.length,1);
});

test('unsupported formats, large files and absent clipboard use the native share action', async () => {
  const p = await phone();
  for(const name of ['a.md','a.txt','a.pdf','a.xyz']) await p.select(new p.TFile(name));
  await p.select(new p.TFile('large.png', 35*1024*1024));
  delete p.sandbox.ClipboardItem;
  await p.select(new p.TFile('photo.png'));
  assert.equal(p.opened.length,6);
  assert.equal(p.reads.length,0);
  assert.equal(p.notices.length,0);
  p.controls.active = new p.TFile('active.md');
  assert.equal(p.controls.command.checkCallback(false),true);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(p.opened.at(-1),'笔记/active.md');
});

test('clipboard rejection falls back, cancelling share never retries or reports success', async () => {
  const p = await phone();
  p.sandbox.navigator.clipboard.write = async()=>{throw new Error('denied')};
  await p.select(new p.TFile('photo.png'));
  assert.deepEqual(p.opened,['笔记/photo.png']);
  p.app.vault.adapter.open = async()=>{throw new DOMException('cancel','AbortError')};
  await p.select(new p.TFile('x.pdf'));
  assert.deepEqual(p.shares,[]);
  assert.deepEqual(p.notices,[]);
});

test('share all selected files together, with no partial copies or folder support', async () => {
  const p = await phone();
  const a = new p.TFile('a.png'), b = new p.TFile('b.pdf');
  await p.select(a,{});
  assert.equal(p.controls.click,undefined);
  await p.select(a,b);
  assert.deepEqual(p.shares[0].map(f=>f.name),['a.png','b.pdf']);
  assert.equal(p.writes.length,0);
  assert.equal(p.opened.length,0);
  p.sandbox.navigator.canShare = ()=>false;
  await p.select(a,b);
  assert.match(p.notices[0],/one at a time/);
  assert.equal(p.shares.length,1);
});

test('Web Share with named files is available without the internal mobile adapter', async () => {
  const p = await phone({native:false});
  await p.select(new p.TFile('guide.pdf'));
  assert.equal(p.shares[0][0].type,'application/pdf');
  delete p.sandbox.navigator.share;
  await p.select(new p.TFile('missing.md'));
  assert.match(p.notices[0],/file manager/);
});

test('a device advertising PDF support gets the original named attachment first', async () => {
  const p = await phone();
  p.sandbox.ClipboardItem.supports = type => type === 'application/pdf';
  await p.select(new p.TFile('Project plan.pdf'));
  assert.deepEqual(p.opened,[]);
  assert.equal(p.writes[0].file.name,'Project plan.pdf');
  assert.equal(p.writes[0].file.type,'application/pdf');
  assert.deepEqual(p.notices,['File copied']);
});

test('unavailable vault files do not generate a successful copy notice', async () => {
  const p = await phone();
  p.app.vault.readBinary = async()=>{throw new Error('unavailable')};
  p.app.vault.adapter.open = async()=>{throw new Error('unavailable')};
  await p.select(new p.TFile('offline.png'));
  assert.equal(p.writes.length,0);
  assert.equal(p.shares.length,0);
  assert.equal(p.notices.length,1);
  assert.match(p.notices[0],/failed/);
});
