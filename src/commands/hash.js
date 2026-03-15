import { pathResolver } from '../utils/pathResolver.js';
import path from 'node:path';
import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Transform, Writable } from 'node:stream';
import crypto from 'crypto';

const createAlgorithm = (algorithm) => {
  if (!algorithm) return 'sha256';
  const algorithms = ['sha256', 'md5', 'sha512'];
  const validAlgorithm = algorithms.indexOf(algorithm);
  if (validAlgorithm !== -1) return algorithms[validAlgorithm];
  throw new Error('Operation failed');
};

export async function createHash(filePath, args) {
  await isFileExist(filePath);

  const dirPath = path.dirname(filePath);
  const { algorithm, save } = args;
  const algoName = createAlgorithm(algorithm);

  const baseName = path.basename(filePath);
  const distFilePath = path.join(dirPath, `${baseName}.${algoName}`);
  const readStream = createReadStream(filePath);

  const transformStream = new Transform({
    transform(chunk, encoding, callback) {
      this.hash = this.hash ?? crypto.createHash(algoName);
      this.hash.update(chunk);
      callback();
    },
    flush(callback) {
      this.hash = this.hash ?? crypto.createHash(algoName);
      const digest = this.hash.digest('hex');
      if (!save) {
        console.log(`${algoName}: ${digest}`);
      } else {
        this.push(digest);
      }
      callback();
    },
  });

  const outputStream = save
    ? createWriteStream(distFilePath, { encoding: 'utf8' })
    : new Writable({ write(_chunk, _enc, cb) { cb(); } });

  await pipeline(readStream, transformStream, outputStream);
}

async function isFileExist(filePath) {
    try {
      await fs.access(filePath);
    } catch (error) {
      throw new Error('Operation failed');
    }
  }

export function hashArgs(args) {
    const parts = args.trim().split(/\s+/);
    const result = { input: null, algorithm: null, save: false };
  
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === '--input' && parts[i + 1]) {
        result.input = parts[i + 1];
      }
      if (parts[i] === '--algorithm' && parts[i + 1]) {
        result.algorithm = parts[i + 1];
      }
      if (parts[i] === '--save') {
        result.save = true;
      }
    }
    if (!result.input) return null;

    return result;
}

export function resolveHashPath(cwd, parsed) {
    return {
      inputPath: pathResolver(cwd, parsed.input),
    };
  }