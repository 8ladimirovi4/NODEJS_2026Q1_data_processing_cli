import fs from 'node:fs/promises';
import { pathResolver } from '../utils/pathResolver.js';
import path from 'node:path';
import { createReadStream } from 'node:fs';

export async function countSummary(filePath) {
  await isFileExist(filePath);

  const readStream = createReadStream(filePath, { encoding: 'utf8' });

  let lines = 0;
  let words = 0;
  let characters = 0;
  let lastCharWasWhitespace = true;
  let lastChar = '';

  readStream.on('data', (chunk) => {
    const str = chunk.toString();
    characters += str.length;
    if (str.length > 0) lastChar = str[str.length - 1];

    lines += (str.match(/\n/g) || []).length;

    for (let i = 0; i < str.length; i++) {
      const isWs = /\s/.test(str[i]);
      if (lastCharWasWhitespace && !isWs) {
        words++;
      }
      lastCharWasWhitespace = isWs;
    }
  });

  await new Promise((resolve, reject) => {
    readStream.on('end', () => {
      if (characters > 0 && lastChar !== '\n') {
        lines++;
      }
      console.log(`Lines: ${lines}`);
      console.log(`Words: ${words}`);
      console.log(`Characters: ${characters}`);
      resolve();
    });
    readStream.on('error', reject);
  });
}

async function isFileExist(filePath) {
  try {
    await fs.access(filePath);
  } catch (error) {
    throw new Error('Operation failed');
  }
}

export function countArgs(args) {
  const parts = args.trim().split(/\s+/);
  const result = { input: null };

  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === '--input' && parts[i + 1]) {
      result.input = parts[i + 1];
      break;
    }
  }

  if (!result.input) return null;

  const inputExt = path.extname(result.input).toLowerCase();
  if (inputExt !== '.txt') return null;

  return result;
}

export function resolveCountPath(cwd, parsed) {
  return {
    inputPath: pathResolver(cwd, parsed.input),
  };
}
