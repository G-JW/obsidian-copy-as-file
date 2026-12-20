import { Platform, PluginSettingTab, Setting } from 'obsidian';
import type CopyAsFile from './main';

const positions = {
  info: ['With Copy path', '与「复制路径」同组'],
  action: ['With file actions', '与「创建副本」同组'],
  system: ['With system actions', '与「使用默认应用打开」同组'],
  plugins: ['With other plugins', '与其他插件同组']
};

export function readSettings(data: unknown) {
  const value = data && typeof data === 'object' ? data : {};
  const position = 'position' in value ? value.position : null;
  return {
    position: typeof position === 'string' && Object.hasOwnProperty.call(positions, position)
      ? position : 'info',
    preferShare: 'preferShare' in value && value.preferShare === true,
    shortcut: !('shortcut' in value && value.shortcut === false)
  };
}

export class CopySettingsTab extends PluginSettingTab {
  constructor(private owner: CopyAsFile, private zh: boolean) {
    super(owner.app, owner);
  }

  display() {
    const { containerEl, owner, zh } = this;
    containerEl.empty();
    new Setting(containerEl)
      .setName(zh ? (Platform.isMobile ? '文件菜单位置' : '右键菜单位置') : 'Context menu position')
      .setDesc(zh ? '下次打开文件菜单时生效。' : 'Applies the next time you open the file menu.')
      .addDropdown(dropdown => {
        for (const [key, labels] of Object.entries(positions)) {
          dropdown.addOption(key, labels[zh ? 1 : 0]);
        }
        dropdown.setValue(owner.options.position).onChange(async position => {
          owner.options.position = position;
          await owner.saveData(owner.options);
        });
      });
    if (Platform.isMobile) {
      new Setting(containerEl)
        .setName(zh ? '始终使用系统分享' : 'Always use the share sheet')
        .setDesc(zh ? '跳过剪贴板，直接分享原文件。' : 'Skip the clipboard and share the original file.')
        .addToggle(toggle => toggle.setValue(owner.options.preferShare).onChange(async preferShare => {
          owner.options.preferShare = preferShare;
          await owner.saveData(owner.options);
        }));
      return;
    }
    new Setting(containerEl)
      .setName(zh ? '文件列表复制快捷键' : 'File explorer copy shortcut')
      .setDesc(zh ? '仅在文件列表有焦点时，用 ⌘C 或 Ctrl+C 复制选中的文件。'
        : 'Use ⌘C or Ctrl+C to copy selected files only when the file explorer has focus.')
      .addToggle(toggle => toggle.setValue(owner.options.shortcut).onChange(async shortcut => {
        owner.options.shortcut = shortcut;
        await owner.saveData(owner.options);
      }));
  }
}
