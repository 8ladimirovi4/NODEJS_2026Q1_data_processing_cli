import path from 'node:path';

export function pathResolver(cwd, filePath) {
  return path.resolve(cwd, filePath);
}
