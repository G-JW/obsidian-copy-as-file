# Changelog

## 1.2.0

- Added **Copy or share file** on iOS, iPadOS and Android. Supported single files use the clipboard first. Other files use the share sheet where available.
- Added **Always use the share sheet** on mobile. Desktop clipboard helpers and keyboard shortcuts only load or register on desktop.
- Restored the menu and settings previews in the community guide and added an AI chat example.
- Mobile APIs were tested with mocks. Device and destination app behavior still needs verification.

## 1.1.0

- Choose one of four context menu groups under **Settings → Copy as File**. The default places the action beside **Copy path**.
- Copy selected files with **⌘C** on macOS or **Ctrl+C** on Windows and Linux when the file explorer has focus. Disable this shortcut in the plugin settings if needed.
- If you manually bound the active-file command to the system copy keys, clear that binding in **Settings → Hotkeys** to preserve text copying.
- Added illustrated guides in [English](.github/README.md) and [简体中文](README.zh-CN.md).

## 1.0.0

- Copy one or more local files from the explorer or copy the active file from the command palette.
