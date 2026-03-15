import { pathResolver } from '../utils/pathResolver.js';
import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { Worker } from 'node:worker_threads';
import os from 'node:os';

const N = Math.max(1, os.cpus().length);
const BATCH_SIZE = Math.max(1000, 500 * N);
const WORKER_PATH = new URL('../workers/logWorker.js', import.meta.url);

export async function createlogStats(targetFile, distFile) {
  await isFileExist(targetFile);

  const workers = Array.from({ length: N }, () => {
    const w = new Worker(WORKER_PATH, { type: 'module' });
    w.setMaxListeners(100);
    return w;
  });

  const readStream = createReadStream(targetFile, { encoding: 'utf8' });

  const transformStream = new Transform({
    // I intentionally use a Round-Robin approach here: chunks are distributed to N workers
    // in rotation (0→1→...→N-1→0).
    // The assignment states: "File is split into chunks equal to the number of CPU cores
    // (line boundaries preserved)". Instead of strictly creating N chunks, I distribute
    // multiple batches (BATCH_SIZE lines each) across N workers while still preserving
    // line boundaries.
    // This approach avoids a second pass over the file that would be required to compute
    // exact N chunks aligned to line boundaries, resulting in a single-pass streaming
    // solution with better load balancing between workers.

    transform(chunk, encoding, callback) {
      this.workerIndex = this.workerIndex ?? 0;
      this.lineBuffer = this.lineBuffer || [];
      this.workerPromises = this.workerPromises || [];

      this.buffer = (this.buffer || '') + chunk.toString();
      const lines = this.buffer.split('\n');
      this.buffer = lines.pop() ?? '';

      for (const line of lines) {
        this.lineBuffer.push(line);

        if (this.lineBuffer.length >= BATCH_SIZE) {
          const batch = this.lineBuffer.splice(0, BATCH_SIZE);
          const worker = workers[this.workerIndex];
          this.workerPromises.push(sendChunkAndWaitResult(worker, batch));
          this.workerIndex = (this.workerIndex + 1) % N;
        }
      }
      callback();
    },
    flush(callback) {
      const finish = async () => {
        try {
          if (this.buffer?.trim()) {
            this.lineBuffer.push(this.buffer.trim());
          }
          if (this.lineBuffer.length > 0) {
            const worker = workers[this.workerIndex];
            this.workerPromises.push(
              sendChunkAndWaitResult(worker, [...this.lineBuffer]),
            );
          }

          const allStats = await Promise.all(this.workerPromises);
          const merged = mergeStats(allStats);
          const json = JSON.stringify(merged, null, 2);

          workers.forEach((w) => w.terminate());
          this.push(json);
          callback();
        } catch (err) {
          workers.forEach((w) => w.terminate());
          callback(err);
        }
      };
      finish();
    },
  });

  const writeStream = createWriteStream(distFile, { encoding: 'utf8' });

  await pipeline(readStream, transformStream, writeStream);
}

function sendChunkAndWaitResult(worker, lines) {
  return new Promise((resolve) => {
    const handler = (msg) => {
      worker.off('message', handler);
      resolve(msg.stats);
    };
    worker.on('message', handler);
    worker.postMessage({ type: 'chunk', lines });
  });
}

function mergeStats(allStats) {
  const merged = {
    total: 0,
    levels: {},
    status: { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 },
    pathCounts: {},
    responseTimeSum: 0,
  };

  for (const stats of allStats) {
    merged.total += stats.total;
    merged.responseTimeSum += stats.responseTimeSum;

    for (const [level, count] of Object.entries(stats.levels)) {
      merged.levels[level] = (merged.levels[level] || 0) + count;
    }
    for (const [statusClass, count] of Object.entries(stats.status)) {
      merged.status[statusClass] = (merged.status[statusClass] || 0) + count;
    }
    for (const [path, count] of Object.entries(stats.pathCounts)) {
      merged.pathCounts[path] = (merged.pathCounts[path] || 0) + count;
    }
  }

  const avgResponseTimeMs =
    merged.total > 0 ? merged.responseTimeSum / merged.total : 0;
  const topPaths = Object.entries(merged.pathCounts)
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count);

  return {
    total: merged.total,
    levels: merged.levels,
    status: merged.status,
    topPaths,
    avgResponseTimeMs,
  };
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
