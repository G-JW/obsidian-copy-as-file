import { Platform, TFile, Workspace } from 'obsidian';

// Obsidian does not expose the explorer selection in its public API.
// Use the same selection as the tree's keyboard actions, including off-screen rows.
type ExplorerTree = { getSelectedItems?: () => unknown };

export function shortcutFiles(workspace: Workspace, event: KeyboardEvent): TFile[] | null {
  if (event.defaultPrevented || event.isComposing || event.repeat || event.shiftKey || event.altKey ||
      event.key.toLowerCase() !== 'c' ||
      (Platform.isMacOS ? !event.metaKey || event.ctrlKey : !event.ctrlKey || event.metaKey)) return null;

  const leaf = workspace.activeLeaf;
  if (!leaf || leaf.view.getViewType() !== 'file-explorer') return null;
  const root = leaf.view.containerEl;
  const doc = root.ownerDocument;
  const target = doc.activeElement;
  if (!target || event.target !== target || (target !== doc.body && !root.contains(target)) ||
      target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]') ||
      doc.getSelection()?.toString() || doc.querySelector('.modal-container, .menu, .prompt')) return null;

  const tree = (leaf.view as { tree?: ExplorerTree }).tree;
  if (typeof tree?.getSelectedItems !== 'function') return null;
  const rows = tree.getSelectedItems();
  if (!Array.isArray(rows) || !rows.length) return null;
  const files: TFile[] = [];
  for (const row of rows as unknown[]) {
    if (!row || typeof row !== 'object' || !('file' in row) || !(row.file instanceof TFile)) return null;
    files.push(row.file);
  }
  return files;
}
