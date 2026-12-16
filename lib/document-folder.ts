import type { DocumentFolder } from "../types/document";

export interface FolderOption {
  folder: DocumentFolder;
  depth: number;
  label: string;
}

function sortByName(a: DocumentFolder, b: DocumentFolder): number {
  return a.nama.localeCompare(b.nama, "id", { sensitivity: "base" });
}

export function getFolderById(
  folderId: string | null | undefined,
  folders: DocumentFolder[]
): DocumentFolder | null {
  if (!folderId) return null;
  return folders.find((folder) => folder.id === folderId) ?? null;
}

export function getChildFolders(
  parentId: string | null | undefined,
  folders: DocumentFolder[]
): DocumentFolder[] {
  const normalizedParent = parentId ?? null;
  return folders
    .filter((folder) => (folder.parentId ?? null) === normalizedParent)
    .sort(sortByName);
}

export function getFolderPath(
  folderId: string | null | undefined,
  folders: DocumentFolder[]
): DocumentFolder[] {
  if (!folderId) return [];
  const path: DocumentFolder[] = [];
  const visited = new Set<string>();
  let current = getFolderById(folderId, folders);

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    path.unshift(current);
    current = getFolderById(current.parentId, folders);
  }

  return path;
}

export function getFolderPathLabel(
  folderId: string | null | undefined,
  folders: DocumentFolder[],
  separator = " / "
): string {
  const path = getFolderPath(folderId, folders);
  return path.map((folder) => folder.nama).join(separator);
}

export function getFolderOptions(folders: DocumentFolder[]): FolderOption[] {
  const options: FolderOption[] = [];

  const walk = (parentId: string | null, depth: number, ancestors: Set<string>) => {
    for (const folder of getChildFolders(parentId, folders)) {
      if (ancestors.has(folder.id)) continue;
      const nextAncestors = new Set(ancestors);
      nextAncestors.add(folder.id);
      const prefix = depth > 0 ? `${"— ".repeat(depth)}` : "";
      options.push({
        folder,
        depth,
        label: `${prefix}${folder.nama}`,
      });
      walk(folder.id, depth + 1, nextAncestors);
    }
  };

  walk(null, 0, new Set());
  return options;
}
