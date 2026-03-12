import { up, cd, ls } from './navigation.js';
import {
  parseCsvToJsonArgs,
  resolveCsvToJsonPaths,
  parseCsvToJson,
} from '../commands/csvToJson.js';

const INVALID_INPUT = 'Invalid input';
const OPERATION_FAILED = 'Operation failed';

export async function argParser(input, workingDir, callback) {
  const [command, ...rest] = input.trim().split(/\s+/);
  const args = rest.join(' ').trim();

  switch (command) {
    case 'up':
      workingDir.current = up(workingDir.current);
      console.log(`You are currently in ${workingDir.current}`);
      break;
    case 'cd':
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
    case 'ls':
      try {
        await ls(workingDir.current);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log(OPERATION_FAILED);
      }
      break;
    case 'csv-to-json': {
      const parsed = parseCsvToJsonArgs(args);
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
    case 'json-to-csv':
      break;
    case 'count':
      break;
    case 'hash':
      break;
    case 'hash-compare':
      break;
    case 'encrypt':
      break;
    case 'decrypt':
      break;
    case 'log-stats':
      break;
    case '.exit':
      callback();
      break;
    default:
      console.log(INVALID_INPUT);
      break;
  }
}
