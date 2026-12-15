# Copy as File

[English](README.md) · [下载最新版](https://github.com/G-JW/obsidian-copy-as-file/releases/latest)

在 Obsidian 文件管理器里选中一个或多个文件，右键选择 **复制文件**，再到系统文件管理器或接受文件附件的应用中粘贴。笔记、PDF、图片等都按文件处理。剪贴板保存的是磁盘文件的引用，粘贴前请保留原文件。

要复制当前打开的文件，请在命令面板运行 **复制当前文件到系统剪贴板**。可在 **设置 → 快捷键** 自行绑定。插件不占用默认复制快捷键，选中或混选文件夹时不显示菜单项。

## 安装

需要 Obsidian 桌面版 1.8.7 或更高版本。从同一版本下载 **main.js** 和 **manifest.json**，放到笔记库的 `.obsidian/plugins/copy-as-file/` 目录，重新加载 Obsidian，在第三方插件中启用 **Copy as File**。

| 平台 | 系统工具 | 剪贴板格式 |
| --- | --- | --- |
| macOS | 自带的 osascript | NSPasteboard 文件 URL |
| Windows | 系统 Windows PowerShell 和 Windows Forms | FileDrop |
| Linux X11 | 需安装 xclip | text/uri-list |
| Linux Wayland | 需安装 wl-clipboard，提供 wl-copy | text/uri-list |

Linux 工具需在 Obsidian 的 PATH 中。部分文件管理器需要额外格式，应用沙箱或企业策略也可能限制剪贴板或子进程。缺少 Linux 工具时插件会提示，不会自动安装或改为复制路径文本。

## 隐私与测试

复制会覆盖系统剪贴板，其他应用及剪贴板管理器可能看到所选路径。插件仅在触发复制时将路径交给本机工具，不读取已有剪贴板或文件内容，不修改文件，不联网，不收集数据。免费，无需账号。

使用 Node.js 24，依次运行 `npm ci`、`npm run lint`、`npm run build` 和 `npm test`。自动化测试模拟菜单和命令，在 macOS、Windows 和 X11 检查剪贴板读写。Wayland 和具体应用的粘贴行为仍需手动验证。

可在测试库中多选带中文和空格的文件，粘贴到空目录核对文件名和内容。再检查混选文件夹时菜单隐藏、命令只复制当前文件，以及禁用插件后菜单项消失。

[MIT 许可证](LICENSE) © GJW
