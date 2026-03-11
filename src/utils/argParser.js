import { up, cd, ls } from './navigation.js';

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
        console.log('Invalid input');
        break;
      }
      try {
        const newPath = await cd(workingDir.current, args);
        if (newPath) {
          workingDir.current = newPath;
          console.log(`You are currently in ${workingDir.current}`);
        } else {
          console.log('Invalid input');
        }
      } catch {
        console.log('Operation failed');
      }
      break;
    case 'ls':
      try {
        await ls(workingDir.current);
        console.log(`You are currently in ${workingDir.current}`);
      } catch {
        console.log('Operation failed');
      }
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
      console.log('Invalid input');
      break;
  }
}
