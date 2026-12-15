import { FileSystemAdapter, getLanguage, Menu, Notice, Plugin, TAbstractFile, TFile } from 'obsidian';
import { copyFiles, MissingTool } from './clipboard';

export default class CopyAsFile extends Plugin {
  onload() {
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
        .setIcon('copy').onClick(() => copy(files)));
    };
    this.registerEvent(workspace.on('file-menu', (menu, file, source) => addItem(menu, [file], source)));
    this.registerEvent(workspace.on('files-menu', addItem));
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
