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

export default (function navigation() {
  return {
    up,
    cd,
  };
})();
