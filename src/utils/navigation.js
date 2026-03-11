import path from 'node:path';

export function up(cwd) {
  if (!cwd) {
    console.error('wrong path');
    return;
  }

  const parent = path.dirname(cwd);
  return cwd === parent ? cwd : parent;
}

export function cd(cwd, targetPath) {
  if (!cwd && !targetPath) {
    console.error('wrong path or targetPath');
    return;
  }
  const resolved = path.resolve(cwd, targetPath);
  return resolved;
}

export default (function navigation() {
  return {
    up,
    cd,
  };
})();
