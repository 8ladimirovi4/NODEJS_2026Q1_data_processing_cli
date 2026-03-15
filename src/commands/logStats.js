import { pathResolver } from '../utils/pathResolver.js';
import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

export async function createlogStats(targetFile, distFile){
    await isFileExist(targetFile);

    const readStream = createReadStream(targetFile, { encoding: 'utf8' });

 
    const transformStream = new Transform({
        transform(chunk, encoding, callback){
            this.buffer = (this.buffer || '') + chunk.toString();
            const lines = this.buffer.split('\n');
            this.buffer = lines.pop() ?? ''

            for(const line of lines){
                const parts = line.trim().split(/\s+/)
                if(parts.length >= 7){
                    const [timestamp, level, service, statusCode, responseTimeMs, method, path] = parts

                    this.rows = this.rows || [] 
                    const obj = {ts: timestamp, l:level}
                    this.rows.push(obj)
                }
            }
            callback()
        },
        flush(callback){
            if(this.buffer.length > 0){
                const parts = this.buffer.trim().split(/\s+/)
                if(parts.length >= 7){
                    const [timestamp, level, service, statusCode, responseTimeMs, method, path] = parts

                    this.rows = this.rows || [] 
                    const obj = {ts: timestamp, l:level}
                    this.rows.push(obj)
                }
            }
            const json = JSON.stringify(this.rows || [], null, 2);
            callback(null, json);
        }
    })

    const writeStream = createWriteStream(distFile, { encoding: 'utf8' });

    await pipeline(readStream, transformStream,writeStream)
}

async function isFileExist(filePath) {
    try {
      await fs.access(filePath);
    } catch (error) {
      throw new Error('Operation failed');
    }
  }

  export function logStatArgs(args) {
    const parts = args.trim().split(/\s+/);
    const result = { input: null, output: null };
  
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === '--input' && parts[i + 1]) {
        result.input = parts[i + 1];
      }
      if (parts[i] === '--output' && parts[i + 1]) {
        result.output = parts[i + 1];
      }
    }

    if (!result.input || !result.output) return null;

    return result;
}

export function resolvelogStatPath(cwd, parsed) {
    return {
      inputPath: pathResolver(cwd, parsed.input),
      outputPath: pathResolver(cwd, parsed.output),
    };
  }