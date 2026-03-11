import { up } from './navigation.js';

export function argParser(input, workingDir, callback) {
  const [command, ...rest] = input.trim().split(/\s+/);
  const args = rest.join(' ');

  switch (command) {
    case 'up':
      workingDir.current = up(workingDir.current);
      console.log(`You are currently in ${workingDir.current}`);
      break;
    case 'cd':
      break;
    case 'ls':
      break;
    case 'csv-to-json':
      break;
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
      console.error(`"${command}" is invalid input`);
      break;
  }
}
