import type { TFile, Vault } from 'obsidian';

// WebViews need an in-memory copy. Larger single files go straight to
// Obsidian's native Share action, which accepts a vault path.
const maxBytes = 32 * 1024 * 1024;
const types = new Map(Object.entries({
  md: 'text/markdown', pdf: 'application/pdf', png: 'image/png',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
  heic: 'image/heic', avif: 'image/avif', zip: 'application/zip',
  mp3: 'audio/mpeg', wav: 'audio/wav', mp4: 'video/mp4', mov: 'video/quicktime',
  csv: 'text/csv', txt: 'text/plain', json: 'application/json',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}));

function mime(file: TFile) {
  return types.get(file.extension.toLowerCase()) ?? 'application/octet-stream';
}

async function asFile(vault: Vault, file: TFile) {
  const bytes = await vault.readBinary(file);
  return new File([bytes], file.name, { type: mime(file), lastModified: file.stat.mtime });
}

async function tryClipboard(vault: Vault, file: TFile) {
  const type = mime(file);
  // Never replace a file with plain text, a URL or a partial selection.
  if (type === 'text/plain' || type === 'application/octet-stream' || file.stat.size > maxBytes ||
      typeof File === 'undefined' || typeof ClipboardItem === 'undefined' ||
      typeof navigator.clipboard?.write !== 'function') return false;
  if (ClipboardItem.supports ? !ClipboardItem.supports(type) : type !== 'image/png') return false;

  // Start write during the tap. WebKit can lose user activation after readBinary.
  const data = asFile(vault, file);
  // The constructor can reject a promised representation before consuming it.
  void data.catch(() => undefined);
  const item = new ClipboardItem({ [type]: data }, { presentationStyle: 'attachment' });
  await navigator.clipboard.write([item]);
  return true;
}

function cancelled(error: unknown) {
  return typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError';
}

export async function transferMobile(vault: Vault, files: TFile[], preferShare: boolean) {
  if (!files.length) return 'unsupported';
  const single = files.length === 1 ? files[0] : null;
  if (single && !preferShare && await tryClipboard(vault, single).catch(() => false)) {
    return mime(single).startsWith('image/') ? 'image' : 'copied';
  }

  try {
    // Obsidian mobile calls adapter.open for its built-in single-file Share action.
    // This method is internal, so check it before falling back to Web Share.
    const adapter = vault.adapter as { open?: (path: string) => Promise<void> };
    if (single && typeof adapter.open === 'function') {
      try {
        await adapter.open(single.path);
        return 'shared';
      } catch (error) {
        if (cancelled(error) || typeof navigator.share !== 'function') throw error;
      }
    }
    if (typeof navigator.share !== 'function' || typeof File === 'undefined' ||
        files.reduce((total, file) => total + file.stat.size, 0) > maxBytes) return 'unsupported';
    const payload = { files: await Promise.all(files.map(file => asFile(vault, file))) };
    if (navigator.canShare && !navigator.canShare(payload)) return 'unsupported';
    await navigator.share(payload);
    return 'shared';
  } catch (error) {
    if (cancelled(error)) return 'cancelled';
    throw error;
  }
}
