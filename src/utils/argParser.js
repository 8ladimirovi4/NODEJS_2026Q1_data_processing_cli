import { up, cd, ls } from '../navigation.js';
import {
  csvToJsonArgs,
  resolveCsvToJsonPaths,
  parseCsvToJson,
} from '../commands/csvToJson.js';
import {
  jsonToCsvArgs,
  resolveJsonToCsvPaths,
  parseJsonToCsv,
} from '../commands/jsonToCsv.js';
import {
  countArgs,
  resolveCountPath,
  countSummary,
} from '../commands/count.js';
import { hashArgs, resolveHashPath, createHash } from '../commands/hash.js';
import {
  hashCompareArgs,
  resolveHashComparePaths,
  hashCompare,
} from '../commands/hashCompare.js';
import {
  encryptArgs,
  resolveEncryptPath,
  encryptFile,
} from '../commands/encrypt.js';
import {
  decryptArgs,
  resolveDecryptPath,
  decryptFile,
} from '../commands/decrypt.js';
import {
  createlogStats,
  logStatArgs,
  resolvelogStatPath,
} from '../commands/logStats.js';

const INVALID_INPUT = 'Invalid input';
const OPERATION_FAILED = 'Operation failed';

export async function argParser(input, workingDir, callback) {
  const [command, ...rest] = input.trim().split(/\s+/);
  const args = rest.join(' ').trim();

  switch (command) {
    case 'up': {
      workingDir.current = up(workingDir.current);
      console.log(`You are currently in ${workingDir.current}`);
      break;
    }
    case 'cd': {
      if (!args) {
        console.log(INVALID_INPUT);
        break;
      }
      try {
        const newPath = await cd(workingDir.current, args);
        if (newPath) {
          workingDir.current = newPath;
          console.log(`You are currently in ${workingDir.current}`);
        } else {
          console.log(INVALID_INPUT);
        }
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case 'ls': {
      try {
        await ls(workingDir.current);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case 'csv-to-json': {
      const parsed = csvToJsonArgs(args);
      if (!parsed) {
        console.log(INVALID_INPUT);
        break;
      }
      const { inputPath, outputPath } = resolveCsvToJsonPaths(
        parsed,
        workingDir.current,
      );
      try {
        await parseCsvToJson(inputPath, outputPath);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case 'json-to-csv': {
      const parsed = jsonToCsvArgs(args);
      if (!parsed) {
        console.log(INVALID_INPUT);
        break;
      }
      const { inputPath, outputPath } = resolveJsonToCsvPaths(
        parsed,
        workingDir.current,
      );
      try {
        await parseJsonToCsv(inputPath, outputPath);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case 'count': {
      const parsed = countArgs(args);
      if (!parsed) {
        console.log(INVALID_INPUT);
        break;
      }
      const { inputPath } = resolveCountPath(workingDir.current, parsed);
      try {
        await countSummary(inputPath);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case 'hash': {
      const parsed = hashArgs(args);
      if (!parsed) {
        console.log(INVALID_INPUT);
        break;
      }
      const { inputPath } = resolveHashPath(workingDir.current, parsed);
      try {
        await createHash(inputPath, parsed);
        console.log(`You are currently in ${workingDir.current}`);
      } catch (error) {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case 'hash-compare': {
      const parsed = hashCompareArgs(args);
      if (!parsed) {
        console.log(INVALID_INPUT);
        break;
      }
      const { inputPath, hashPath } = resolveHashComparePaths(
        workingDir.current,
        parsed,
      );
      try {
        await hashCompare(inputPath, hashPath, parsed);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case 'encrypt': {
      const parsed = encryptArgs(args);
      if (!parsed) {
        console.log(INVALID_INPUT);
        break;
      }
      const { inputPath, outputPath } = resolveEncryptPath(
        workingDir.current,
        parsed,
      );
      try {
        await encryptFile(inputPath, outputPath, parsed);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case 'decrypt': {
      const parsed = decryptArgs(args);
      if (!parsed) {
        console.log(INVALID_INPUT);
        break;
      }
      const { inputPath, outputPath } = resolveDecryptPath(
        workingDir.current,
        parsed,
      );
      try {
        await decryptFile(inputPath, outputPath, parsed);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case 'log-stats': {
      const parsed = logStatArgs(args);
      if (!parsed) {
        console.log(INVALID_INPUT);
        break;
      }
      const { inputPath, outputPath } = resolvelogStatPath(
        workingDir.current,
        parsed,
      );
      try {
        await createlogStats(inputPath, outputPath);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    }
    case '.exit': {
      callback();
      break;
    }
    default: {
      console.log(INVALID_INPUT);
      break;
    }
  }
}
