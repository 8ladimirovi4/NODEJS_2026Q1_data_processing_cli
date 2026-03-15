import path from 'node:path';
import { pathResolver } from '../utils/pathResolver.js';
import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';

export async function parseJsonToCsv(jsonPath, csvPath) {
  await isFileExist(jsonPath);

  const readStream = createReadStream(jsonPath, { encoding: 'utf8' });

  const jsonToCsvTransform = new Transform({
    transform(chunk, encoding, callback) {
      this.buffer = (this.buffer || '') + chunk;
      callback();
    },
    flush(callback) {
      try {
        const data = this.buffer?.trim() || '[]';
        const arr = JSON.parse(data);

        if (!Array.isArray(arr) || arr.length === 0) {
          callback(new Error('Operation failed'));
          return;
        }

        const first = arr[0];
        if (typeof first !== 'object' || first === null) {
          callback(new Error('Operation failed'));
          return;
        }

        const headers = Object.keys(first);
        const headerLine = headers.map((h) => escapeCsvValue(h)).join(',');
        this.push(headerLine + '\n');

        for (const obj of arr) {
          const row = headers.map((h) => escapeCsvValue(obj[h])).join(',');
          this.push(row + '\n');
        }

        callback();
      } catch {
        callback(new Error('Operation failed'));
      }
    },
  });

  const writeStream = createWriteStream(csvPath, { encoding: 'utf8' });

  await pipeline(readStream, jsonToCsvTransform, writeStream);
}

function escapeCsvValue(value) {
  const str = String(value ?? '');
  if (
    str.includes(',') ||
    str.includes('"') ||
    str.includes('\n') ||
    str.includes('\r')
  ) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

async function isFileExist(filePath) {
  try {
    await fs.access(filePath);
  } catch {
    throw new Error('Operation failed');
  }
}

export function jsonToCsvArgs(args) {
  const parts = args.trim().split(/\s+/);
  const result = { input: null, output: null };

  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === '--input' && parts[i + 1]) {
      result.input = parts[i + 1];
      i++;
    } else if (parts[i] === '--output' && parts[i + 1]) {
      result.output = parts[i + 1];
      i++;
    }
  }

  if (!result.input || !result.output) {
    return null;
  }

  const inputExt = path.extname(result.input).toLowerCase();
  const outputExt = path.extname(result.output).toLowerCase();

  if (inputExt !== '.json' || outputExt !== '.csv') {
    return null;
  }

  return result;
}

export function resolveJsonToCsvPaths(parsed, cwd) {
  return {
    inputPath: pathResolver(cwd, parsed.input),
    outputPath: pathResolver(cwd, parsed.output),
  };
}
