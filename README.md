**Paste a note, PDF, or image into an AI chat as an attachment.** You can also paste files into an email or a folder.

Try it with ChatGPT or another chat that accepts pasted files.

1. Select your meeting notes and a project brief in Obsidian’s file explorer.
2. Right-click the selection and choose **Copy as file**.
3. Paste into the chat, check the attachments, then ask *“Which decisions changed the project timeline?”*

![The desktop file menu with Copy as file above Copy path](docs/menu-en.png)

- **Desktop** — Select files in the file explorer and press **⌘C** on macOS or **Ctrl+C** on Windows and Linux. Keep the originals in place until you paste. Folders aren’t supported.
- **iOS, iPadOS and Android** — Long-press a file and choose **Copy or share file**. The plugin tries the clipboard first. Most notes and PDFs open the share sheet instead. Images may paste without their original filename.

In **Settings → Copy as File**, choose a menu group, disable the desktop shortcut, or set mobile to always share the original file.

![Desktop settings for menu placement and the copy shortcut](docs/settings-en.png)

Linux requires `xclip` on X11 or `wl-clipboard` on Wayland.
