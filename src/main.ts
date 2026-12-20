import { FileSystemAdapter, getLanguage, Menu, Notice, Platform, Plugin, TAbstractFile, TFile } from 'obsidian';
import { transferMobile } from './mobile';
import { CopySettingsTab, readSettings } from './settings';
import { shortcutFiles } from './explorer';

export default class CopyAsFile extends Plugin {
  options = readSettings(null);

  async onload() {
    this.options = readSettings(await this.loadData());
    const zh = ['zh', 'zh-CN', 'zh-Hans'].includes(getLanguage());
    const { workspace, vault } = this.app;
    // Keep Node built-ins out of the mobile startup path.
    const desktop = Platform.isMobile ? null : await import('./clipboard');
    const copy = async (files: TFile[]) => {
      try {
        if (!desktop) {
          const result = await transferMobile(vault, files, this.options.preferShare);
          if (result === 'shared' || result === 'cancelled') return;
          if (result === 'unsupported') {
            new Notice(files.length > 1
              ? (zh ? '无法一起分享这些文件，请逐个分享。' : 'Share these files one at a time.')
              : (zh ? '无法分享此文件，请使用系统文件管理器。' : 'Use your file manager to share this file.'));
            return;
          }
          if (result === 'image') {
            new Notice(zh ? '已复制图片' : 'Image copied');
            return;
          }
        } else {
          const adapter = vault.adapter;
          if (!(adapter instanceof FileSystemAdapter)) throw new Error('Local files required');
          await desktop.copyFiles(files.map(file => adapter.getFullPath(file.path)));
        }
        new Notice(zh ? `已复制 ${files.length} 个文件` :
          files.length === 1 ? 'File copied' : `${files.length} files copied`);
      } catch (error) {
        if (desktop && error instanceof desktop.MissingTool) {
          new Notice(zh ? `请先安装 ${error.message}` : `Install ${error.message} to copy files.`);
        } else if (Platform.isMobile) {
          new Notice(zh ? '无法复制或分享，请确认文件已下载到本机。' : 'Copy or share failed. Check that the file is available offline.');
        } else {
          new Notice(zh ? '复制失败，请检查文件和剪贴板权限。' : 'Copy failed. Check file and clipboard permissions.');
        }
      }
    };
    const addItem = (menu: Menu, files: TAbstractFile[], source: string) => {
      if (!['file-explorer', 'file-explorer-context-menu'].includes(source) || !files.length || !files.every(file => file instanceof TFile)) return;
      const title = Platform.isMobile
        ? (zh ? '复制或分享文件' : 'Copy or share file')
        : (zh ? '复制文件' : 'Copy as file');
      menu.addItem(item => item.setTitle(title)
        .setSection(this.options.position === 'plugins' ? '' : this.options.position)
        .setIcon('copy').onClick(() => copy(files)));
    };
    this.registerEvent(workspace.on('file-menu', (menu, file, source) => addItem(menu, [file], source)));
    this.registerEvent(workspace.on('files-menu', addItem));
    this.addSettingTab(new CopySettingsTab(this, zh));
    if (!Platform.isMobile) {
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
    }
    this.addCommand({
      id: 'copy-current-file',
      name: Platform.isMobile
        ? (zh ? '复制或分享当前文件' : 'Copy or share current file')
        : (zh ? '复制当前文件到系统剪贴板' : 'Copy current file as file'),
      checkCallback: checking => {
        const file = workspace.getActiveFile();
        if (!file) return false;
        if (!checking) void copy([file]);
        return true;
      }
    });
  }
}
