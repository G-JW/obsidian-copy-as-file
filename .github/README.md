# Copy as File

[简体中文](../README.zh-CN.md) · [Install in Obsidian](https://community.obsidian.md/plugins/copy-as-file) · [Releases](https://github.com/G-JW/obsidian-copy-as-file/releases)

Copy notes, PDFs, images or other files from Obsidian and paste them into a folder or an app that accepts file attachments. On desktop, the clipboard points to the saved files. Keep them in place until you paste.

**Try it in an AI chat.** Copy a PDF and your meeting notes, paste them into a chat that accepts those attachments, then ask “Which decisions changed the timeline?” Check the attachments and the destination’s privacy settings before sending.

![Menu preview showing Copy as file directly above Copy path](../docs/menu-en.png)

## Desktop

- **Right-click** one or more files in the file explorer and choose **Copy as file**. Folder and mixed selections are excluded.
- **Use the keyboard** with the file explorer focused. Press **⌘C** on macOS or **Ctrl+C** on Windows and Linux. To select a file without opening it, hold Option on macOS or Alt on Windows and Linux while clicking a file. A regular click may move focus to the editor.
- **Copy the open file** with **Copy current file as file** in the command palette. This command uses the active document, even when you selected other files in the explorer.

## iOS, iPadOS and Android

Long-press a file in the file explorer and choose **Copy or share file**. For the open document, run **Copy or share current file** in the command palette.

- For a single supported format, the plugin requests a clipboard attachment. An image may paste as image data and lose its original name. Markdown and PDF files usually open the system share sheet. Choose the destination there, or choose Copy if your system offers it.
- Turn on **Settings → Copy as File → Always use the share sheet** to send the original file directly to the share sheet.
- Multiple files require system support for sharing them together. Otherwise, share one at a time. To limit memory use, selections over 32 MiB bypass in-memory transfer. Large single files use Obsidian’s native Share action when available.

Mobile behavior depends on the device and receiving app. The native share fallback uses the mobile adapter’s internal open method when available. Web Share is the alternative. Mobile tests simulate these interfaces. Physical device testing is still pending.

## Settings

Open **Settings → Copy as File**. Choose the group for the next context menu. The default puts the action next to **Copy path**. You can also group it with file actions, system actions or other plugins. Exact order depends on Obsidian and other plugins.

![Settings preview with menu position and file explorer shortcut](../docs/settings-en.png)

The explorer shortcut is on by default. Turn it off here if another plugin uses the same keys. Editing, renaming and search fields keep their usual copy behavior. If you previously assigned ⌘C or Ctrl+C to the active-file command in **Settings → Hotkeys**, remove that global binding to avoid overriding text copy.

## Install

Requires Obsidian 1.8.7 or newer. In **Settings → Community plugins → Browse**, search for **GJW**, choose **Copy as File**, then install and enable it.

For manual installation, download **main.js** and **manifest.json** from the same [release](https://github.com/G-JW/obsidian-copy-as-file/releases/latest). Put both in `.obsidian/plugins/copy-as-file/` in your vault, reload plugins and enable **Copy as File**.

## Platform support

| Platform | Clipboard or sharing tool | Format |
| --- | --- | --- |
| macOS | Built-in osascript | NSPasteboard file URLs |
| Windows | Windows PowerShell with Windows Forms | FileDrop |
| Linux, X11 | Install xclip | text/uri-list |
| Linux, Wayland | Install wl-clipboard for wl-copy | text/uri-list |
| iOS, iPadOS, Android | System clipboard or share sheet | Supported attachment, image or shared file |

Linux helpers must be on Obsidian's PATH. Some file managers require additional formats. App sandboxes or enterprise restrictions may block clipboard access or helper processes. The plugin reports a missing Linux tool and never installs software. There is no plain-text fallback.

The shortcut reads the focused explorer’s internal selection because Obsidian has no public API for keyboard selections. If this changes, use the right-click menu or command palette.

## Privacy

Copying replaces the system clipboard. Other apps and clipboard managers may see the selected paths. Desktop helpers receive paths only when invoked. On mobile, clipboard and Web Share transfers read the selected files into memory. The plugin does not read the clipboard, modify files, collect analytics or upload anything. Pasting or sharing with another app gives that app access to the files. No account or payment is required.

## Development

Use Node.js 24. Run `npm ci`, `npm run lint`, `npm run build` and `npm test` in order. Tests load the built bundle with a simulated workspace. CI checks native clipboard round trips on macOS, Windows and X11. Wayland and app-specific paste behavior need manual verification.

To test in a spare vault, select two files with spaces and non-English names. Paste into an empty folder and check both names and contents. Verify that a mixed selection hides the action, the command targets the active file, and disabling the plugin removes the menu item.

[MIT](../LICENSE) © GJW
