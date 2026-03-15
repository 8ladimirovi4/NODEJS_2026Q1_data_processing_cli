import { pathResolver } from '../utils/pathResolver.js';
import path from 'node:path';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Transform, Writable } from 'node:stream';
import crypto from 'node:crypto';

const createAlgorithm = (algorithm) => {
  if (!algorithm) return 'sha256';
  const algorithms = ['sha256', 'md5', 'sha512'];
  const validAlgorithm = algorithms.indexOf(algorithm);
  if (validAlgorithm !== -1) return algorithms[validAlgorithm];
  throw new Error('Operation failed');
};

export async function hashCompare(inputPath, hashPath, args) {
  await isFileExist(inputPath);
  await isFileExist(hashPath);

  const { algorithm } = args;
  const algoName = createAlgorithm(algorithm);

  let computedDigest = null;
  const readStream = createReadStream(inputPath);

  const transformStream = new Transform({
    transform(chunk, encoding, callback) {
      this.hash = this.hash ?? crypto.createHash(algoName);
      this.hash.update(chunk);
      callback();
    },
    flush(callback) {
      this.hash = this.hash ?? crypto.createHash(algoName);
      computedDigest = this.hash.digest('hex');
      callback();
    },
  });

  const writable = new Writable({ write(_chunk, _enc, cb) { cb(); } });
  await pipeline(readStream, transformStream, writable);

  const expectedHashContent = await fs.readFile(hashPath, { encoding: 'utf8' });
  const content = expectedHashContent.trim();
  const expectedHash = (content.includes(':')
    ? content.split(':').slice(1).join(':').trim()
    : content
  ).toLowerCase();
  const computed = computedDigest.toLowerCase();

  if (expectedHash === computed) {
    console.log('OK');
  } else {
    console.log('MISMATCH');
  }
}

async function isFileExist(filePath) {
  try {
    await fs.access(filePath);
  } catch {
    throw new Error('Operation failed');
  }
}

export function hashCompareArgs(args) {
  const parts = args.trim().split(/\s+/);
  const result = { input: null, hash: null, algorithm: null };

  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === '--input' && parts[i + 1]) {
      result.input = parts[i + 1];
    }
    if (parts[i] === '--hash' && parts[i + 1]) {
      result.hash = parts[i + 1];
    }
    if (parts[i] === '--algorithm' && parts[i + 1]) {
      result.algorithm = parts[i + 1];
    }
  }

  if (!result.input || !result.hash) return null;

  return result;
}

export function resolveHashComparePaths(cwd, parsed) {
  return {
    inputPath: pathResolver(cwd, parsed.input),
    hashPath: pathResolver(cwd, parsed.hash),
  };
}
