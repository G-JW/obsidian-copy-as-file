# Copy as File

[English](.github/README.md) · [在 Obsidian 中安装](https://community.obsidian.md/plugins/copy-as-file) · [版本下载](https://github.com/G-JW/obsidian-copy-as-file/releases)

从 Obsidian 复制笔记、PDF、图片等文件，粘贴到系统文件夹或接受附件的应用中。桌面端剪贴板保存的是磁盘文件的引用，粘贴前请保留原文件。

**试试 AI 对话。** 选中会议记录和项目计划 PDF，右键点「复制文件」，粘贴到支持这两种附件的 AI 对话框，问一句「会议上的哪些决定影响了原定工期？」发送前请核对附件和接收方的隐私设置。

![菜单效果示意图，「复制文件」紧挨在「复制路径」上方](docs/menu-zh.png)

## 桌面端

- **右键菜单**　在文件列表中选中一个或多个文件，右键点「复制文件」。选中或混选文件夹时不显示该操作。
- **快捷键**　焦点在文件列表时，macOS 按 **⌘C**，Windows 和 Linux 按 **Ctrl+C**。普通单击可能打开笔记并把焦点移到编辑器。想只选中而不打开，可按住 Option（Windows 和 Linux 用 Alt）单击文件。
- **命令面板**　运行「复制当前文件到系统剪贴板」会复制当前打开的文件，即使文件列表里选中了其他文件。

## iOS、iPadOS 和 Android

在文件列表长按文件，选择「复制或分享文件」。也可在命令面板运行「复制或分享当前文件」。

- 单个文件会优先尝试以附件形式写入剪贴板。图片可能仅以图像形式粘贴，无法保留原名。Markdown 和 PDF 通常会打开系统分享面板，可在面板中选择目标应用，或使用系统提供的「复制」选项（如有）。
- 如需分享原文件，可在「设置 → Copy as File」打开「始终使用系统分享」。
- 多选时尝试一起分享，设备不支持时请逐个分享。为控制内存占用，总大小超过 32 MiB 时会跳过内存传输，大文件请单独使用 Obsidian 的原生分享功能。

移动端的效果取决于设备和接收应用。插件优先通过 Obsidian 移动端内置的文件打开接口调用系统分享，必要时尝试 Web Share。已模拟测试，尚未在手机和平板上实测。

## 设置

打开 **设置 → Copy as File**。默认与「复制路径」同组，也可选择与「创建副本」「使用默认应用打开」或其他插件同组。下次打开右键菜单即生效，组内顺序由 Obsidian 和其他插件决定。

![设置页效果示意图，显示右键菜单位置和文件列表复制快捷键开关](docs/settings-zh.png)

文件列表复制快捷键默认开启，可在这里关闭。编辑正文、重命名和搜索时保留原有的文字复制行为。如果你以前在「设置 → 快捷键」里给「复制当前文件到系统剪贴板」绑定过 ⌘C 或 Ctrl+C，请移除该全局绑定，避免覆盖正文复制。

## 安装

需要 Obsidian 1.8.7 或更高版本。进入 **设置 → 第三方插件 → 浏览**，搜索作者 **GJW**，选择 **Copy as File**，安装并启用。

也可从[同一版本](https://github.com/G-JW/obsidian-copy-as-file/releases/latest)下载 **main.js** 和 **manifest.json**，放到笔记库的 `.obsidian/plugins/copy-as-file/` 目录，重新加载插件后启用。

## 平台支持

| 平台 | 系统工具 | 传输方式 |
| --- | --- | --- |
| macOS | 自带的 osascript | NSPasteboard 文件 URL |
| Windows | 系统 Windows PowerShell 和 Windows Forms | FileDrop |
| Linux X11 | 需安装 xclip | text/uri-list |
| Linux Wayland | 需安装 wl-clipboard，提供 wl-copy | text/uri-list |
| iOS、iPadOS、Android | 系统剪贴板或分享面板 | 受支持的附件、图像或分享原文件 |

Linux 工具需在 Obsidian 的 PATH 中。部分文件管理器需要额外格式，应用沙箱或企业策略也可能限制剪贴板或子进程。缺少 Linux 工具时插件会提示，不会自动安装或改为复制路径文本。

Obsidian 暂未提供读取文件列表键盘选区的公开接口，快捷键需要读取文件树的内部选区。如果后续版本更改该接口，可继续用右键菜单或命令面板。

## 隐私与测试

复制会覆盖系统剪贴板，其他应用及剪贴板管理器可能看到所选路径。桌面端仅在触发复制时将路径交给本机工具。手机和平板通过剪贴板或 Web Share 传输时会将所选文件读入内存。插件不读取已有剪贴板，不修改文件，不联网，不收集数据。粘贴或分享后，接收应用可访问相应文件。免费，无需账号。

使用 Node.js 24，依次运行 `npm ci`、`npm run lint`、`npm run build` 和 `npm test`。自动化测试模拟菜单和命令，在 macOS、Windows 和 X11 检查剪贴板读写。Wayland 和具体应用的粘贴行为仍需手动验证。

可在测试库中多选带中文和空格的文件，粘贴到空目录核对文件名和内容。再检查混选文件夹时菜单隐藏、命令只复制当前文件，以及禁用插件后菜单项消失。

[MIT 许可证](LICENSE) © GJW
