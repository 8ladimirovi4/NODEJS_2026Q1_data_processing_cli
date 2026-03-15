import path from 'node:path';
import { pathResolver } from '../utils/pathResolver.js';
import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';

export async function parseCsvToJson(csvPath, jsonPath) {
  await isFileExist(csvPath);

  const readStream = createReadStream(csvPath, { encoding: 'utf8' });

  const csvToJsonTransform = new Transform({
    transform(chunk, encoding, callback) {
      this.buffer = (this.buffer || '') + chunk;
      const lines = this.buffer.split('\n');
      this.buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        if (!this.headers) {
          this.headers = trimmed.split(',').map((h) => h.trim());
          continue;
        }

        const values = trimmed.split(',').map((v) => v.trim());
        const obj = {};
        this.headers.forEach((h, i) => {
          obj[h] = values[i] ?? '';
        });
        this.rows = this.rows || [];
        this.rows.push(obj);
      }
      callback();
    },
    flush(callback) {
      if (this.buffer?.trim() && this.headers) {
        const values = this.buffer
          .trim()
          .split(',')
          .map((v) => v.trim());
        const obj = {};
        this.headers.forEach((h, i) => {
          obj[h] = values[i] ?? '';
        });
        this.rows = this.rows || [];
        this.rows.push(obj);
      }
      const json = JSON.stringify(this.rows || [], null, 2);
      this.push(json);
      callback();
    },
  });

  const writeStream = createWriteStream(jsonPath, { encoding: 'utf8' });

  //Readable Stream → Transform Stream → Writable Stream pipeline
  await pipeline(readStream, csvToJsonTransform, writeStream);
}

async function isFileExist(filePath) {
  try {
    await fs.access(filePath);
  } catch (error) {
    throw new Error('Operation failed');
  }
}

export function csvToJsonArgs(args) {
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

  if (inputExt !== '.csv' || outputExt !== '.json') {
    return null;
  }

  return result;
}

export function resolveCsvToJsonPaths(parsed, cwd) {
  return {
    inputPath: pathResolver(cwd, parsed.input),
    outputPath: pathResolver(cwd, parsed.output),
  };
}
