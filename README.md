# Copy as File

[简体中文](README.zh-CN.md) · [Download](https://github.com/G-JW/obsidian-copy-as-file/releases/latest)

Right-click a note, PDF, image or several files in the Obsidian file explorer and select **Copy as file**. Paste into a file manager or an app that accepts file attachments. Keep the originals in place until you paste. The clipboard holds references to the saved files.

To copy the open file, run **Copy current file as file** from the command palette. Assign a shortcut in **Settings → Hotkeys** if you like. Regular text copying stays unchanged. Folder and mixed file/folder selections have no menu item.

## Install

Requires desktop Obsidian 1.8.7 or newer. Download **main.js** and **manifest.json** from the same release. Put both in `.obsidian/plugins/copy-as-file/` inside your vault, reload Obsidian and enable **Copy as File** under **Community plugins**.

| Desktop | Clipboard helper | Format |
| --- | --- | --- |
| macOS | Built-in osascript | NSPasteboard file URLs |
| Windows | Windows PowerShell with Windows Forms | FileDrop |
| Linux, X11 | Install xclip | text/uri-list |
| Linux, Wayland | Install wl-clipboard for wl-copy | text/uri-list |

Linux helpers must be on Obsidian's PATH. Some file managers require additional formats. App sandboxes or enterprise restrictions may block clipboard access or helper processes. The plugin reports a missing Linux tool and never installs software. There is no plain-text fallback.

## Privacy

Copying replaces the system clipboard. Other apps and clipboard managers may see the selected paths. The plugin passes these paths to a local helper only when invoked. It does not read clipboard history or file contents, change files, collect analytics or use the network. No account or payment is required.

## Development

Use Node.js 24. Run `npm ci`, `npm run lint`, `npm run build` and `npm test` in order. Tests load the built bundle with a simulated workspace. CI checks native clipboard round trips on macOS, Windows and X11. Wayland and app-specific paste behavior need manual verification.

To test in a spare vault, select two files with spaces and non-English names. Paste into an empty folder and check both names and contents. Verify that a mixed selection hides the action, the command targets the active file, and disabling the plugin removes the menu item.

[MIT](LICENSE) © GJW
