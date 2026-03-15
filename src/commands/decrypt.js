import { pathResolver } from '../utils/pathResolver.js';
import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import crypto from 'crypto';
import { Buffer } from 'node:buffer';

const HEADER_SIZE = 28;
const AUTH_TAG_SIZE = 16;

export async function decryptFile(inputPath, outputPath, args) {
  await isFileExist(inputPath);

  const { password } = args;

  const stat = await fs.stat(inputPath);
  const fileSize = stat.size;
  if (fileSize < HEADER_SIZE + AUTH_TAG_SIZE) {
    throw new Error('Operation failed');
  }

  const header = Buffer.alloc(HEADER_SIZE);
  const authTag = Buffer.alloc(AUTH_TAG_SIZE);
  const fd = await fs.open(inputPath, 'r');
  try {
    await fd.read(header, 0, HEADER_SIZE, 0);
    await fd.read(authTag, 0, AUTH_TAG_SIZE, fileSize - AUTH_TAG_SIZE);
  } finally {
    await fd.close();
  }

  const salt = header.subarray(0, 16);
  const iv = header.subarray(16, 28);
  const key = crypto.scryptSync(password, salt, 32);

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);

  const ciphertextEnd = fileSize - AUTH_TAG_SIZE - 1;
  const readStream = createReadStream(inputPath, {
    start: HEADER_SIZE,
    end: ciphertextEnd,
  });
  const writeStream = createWriteStream(outputPath, { encoding: null });

  try {
    await pipeline(readStream, decipher, writeStream);
  } catch {
    throw new Error('Operation failed');
  }
}

async function isFileExist(filePath) {
  try {
    await fs.access(filePath);
  } catch {
    throw new Error('Operation failed');
  }
}

export function decryptArgs(args) {
  const parts = args.trim().split(/\s+/);
  const result = { input: null, output: null, password: null };

  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === '--input' && parts[i + 1]) {
      result.input = parts[i + 1];
    }
    if (parts[i] === '--output' && parts[i + 1]) {
      result.output = parts[i + 1];
    }
    if (parts[i] === '--password' && parts[i + 1] && !parts[i + 1].startsWith('--')) {
      result.password = parts[i + 1];
    }
  }

  if (!result.input || !result.output || !result.password) return null;

  return result;
}

export function resolveDecryptPath(cwd, parsed) {
  return {
    inputPath: pathResolver(cwd, parsed.input),
    outputPath: pathResolver(cwd, parsed.output),
  };
}
