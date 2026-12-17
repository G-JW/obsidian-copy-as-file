import { FileSystemAdapter, getLanguage, Menu, Notice, Plugin, TAbstractFile, TFile } from 'obsidian';
import { copyFiles, MissingTool } from './clipboard';

import { CopySettingsTab, readSettings } from './settings';
import { shortcutFiles } from './explorer';

export default class CopyAsFile extends Plugin {
  options = readSettings(null);

  async onload() {
    this.options = readSettings(await this.loadData());
    const zh = ['zh', 'zh-CN', 'zh-Hans'].includes(getLanguage());
    const { workspace, vault } = this.app;
    const copy = async (files: TFile[]) => {
      try {
        const adapter = vault.adapter;
        if (!(adapter instanceof FileSystemAdapter)) throw new Error('Local files required');
        await copyFiles(files.map(file => adapter.getFullPath(file.path)));
        new Notice(zh ? `已复制 ${files.length} 个文件` :
          files.length === 1 ? 'File copied' : `${files.length} files copied`);
      } catch (error) {
        if (error instanceof MissingTool) {
          new Notice(zh ? `请先安装 ${error.message}` : `Install ${error.message} to copy files.`);
        } else {
          new Notice(zh ? '复制失败，请检查文件和剪贴板权限。' : 'Copy failed. Check file and clipboard permissions.');
        }
      }
    };
    const addItem = (menu: Menu, files: TAbstractFile[], source: string) => {
      if (!['file-explorer', 'file-explorer-context-menu'].includes(source) || !files.length || !files.every(file => file instanceof TFile)) return;
      menu.addItem(item => item.setTitle(zh ? '复制文件' : 'Copy as file')
        .setSection(this.options.position === 'plugins' ? '' : this.options.position)
        .setIcon('copy').onClick(() => copy(files)));
    };
    this.registerEvent(workspace.on('file-menu', (menu, file, source) => addItem(menu, [file], source)));
    this.registerEvent(workspace.on('files-menu', addItem));
    this.addSettingTab(new CopySettingsTab(this, zh));
    // A global command hotkey would also consume the editor's native copy action.
    const onKey = (event: KeyboardEvent) => {
      if (!this.options.shortcut) return;
      const files = shortcutFiles(workspace, event);
      if (!files) return;
      event.preventDefault();
      event.stopPropagation();
      void copy(files);
    };
    this.registerDomEvent(window, 'keydown', onKey, true);
    this.registerEvent(workspace.on('window-open', (_, win) => {
      this.registerDomEvent(win, 'keydown', onKey, true);
    }));
    this.addCommand({
      id: 'copy-current-file',
      name: zh ? '复制当前文件到系统剪贴板' : 'Copy current file as file',
      checkCallback: checking => {
        const file = workspace.getActiveFile();
        if (!file) return false;
        if (!checking) void copy([file]);
        return true;
      }
    });
  }
}
