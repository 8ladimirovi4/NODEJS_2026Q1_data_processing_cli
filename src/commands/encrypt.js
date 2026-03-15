import { pathResolver } from '../utils/pathResolver.js';
import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Writable } from 'node:stream';
import crypto from 'crypto';
import { Buffer } from 'node:buffer';

export async function encryptFile(targetFile, distFile, args){
    await isFileExist(targetFile)
    
    const { password } = args

  const readStream = createReadStream(targetFile);
  const salt = crypto.randomBytes(16)
  const iv = crypto.randomBytes(12)
  const header = Buffer.concat([salt, iv])
  const key = crypto.scryptSync(password, salt, 32)
  let headerWritten = false;

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);


  const writeStream = createWriteStream(distFile, { encoding: null });

  const outputStream = new Writable({
    write(chunk, encoding, callback) {
      const writeChunk = (err) => {
        if (err) return callback(err);
        callback();
      };
      if (!headerWritten) {
        writeStream.write(header, (err) => {
          if (err) return callback(err);
          headerWritten = true;
          writeStream.write(chunk, writeChunk);
        });
      } else {
        writeStream.write(chunk, writeChunk);
      }
    },
    final(callback) {
      const authTag = cipher.getAuthTag();
      const writeAuthTag = (err) => {
        if (err) return callback(err);
        writeStream.end(callback);
      };
      if (!headerWritten) {
        writeStream.write(header, (err) => {
          if (err) return callback(err);
          headerWritten = true;
          writeStream.write(authTag, writeAuthTag);
        });
      } else {
        writeStream.write(authTag, writeAuthTag);
      }
    },
  });
  await pipeline(readStream, cipher, outputStream);

}

async function isFileExist(filePath) {
    try {
      await fs.access(filePath);
    } catch (error) {
      throw new Error('Operation failed');
    }
  }

  export function encryptArgs(args) {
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

    if (!result.input || !result.output  || !result.password ) return null;

    return result;
}

export function resolveEncryptPath(cwd, parsed) {
    return {
      inputPath: pathResolver(cwd, parsed.input),
      outputPath: pathResolver(cwd, parsed.output),
    };
  }