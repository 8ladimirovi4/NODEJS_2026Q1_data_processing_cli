import path from 'node:path';
import fs from 'node:fs/promises';

export function up(cwd) {
  if (!cwd) return cwd;

  const parent = path.dirname(cwd);
  return cwd === parent ? cwd : parent;
}

export async function cd(cwd, targetPath) {
  const pathToUse = targetPath?.trim();
  if (!cwd || !pathToUse) return null;

  const resolved = path.resolve(cwd, pathToUse);

  try {
    const stat = await fs.stat(resolved);
    if (!stat.isDirectory()) {
      throw new Error('Operation failed');
    }
    return resolved;
  } catch (err) {
    if (err.message === 'Operation failed') throw err;
    throw new Error('Operation failed');
  }
}

function getMaxNameLength(entries) {
  if (entries.length === 0) return 0;
  return Math.max(...entries.map((e) => e.name.length));
}

export async function ls(cwd) {
  if (!cwd) return null;

  const entries = await fs.readdir(cwd, { withFileTypes: true });

  entries.sort((a, b) => {
    const typeOrder = (a.isDirectory() ? 0 : 1) - (b.isDirectory() ? 0 : 1);
    return typeOrder !== 0 ? typeOrder : a.name.localeCompare(b.name);
  });

  const maxNameLength = getMaxNameLength(entries);
  const padding = 2;

  for (const entry of entries) {
    const type = entry.isDirectory() ? '[folder]' : '[file]';
    const spaces = ' '.repeat(maxNameLength - entry.name.length + padding);
    console.log(`${entry.name}${spaces}${type}`);
  }
}

export default (function navigation() {
  return {
    up,
    cd,
    ls,
  };
})();
