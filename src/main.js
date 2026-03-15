import { createInterface } from 'readline/promises';
import os from 'node:os';
import { startRepl } from './repl.js';

async function main() {
  const { stdin, stdout } = process;
  const workingDir = { current: os.homedir() };

  const rl = createInterface({
    input: stdin,
    output: stdout,
  });

  rl.on('close', () => {
    console.log('\nThank you for using Data Processing CLI!');
    process.exit(0);
  });

  console.log('Welcome to Data Processing CLI!');
  console.log(`You are currently in ${workingDir.current}`);

  await startRepl(rl, workingDir);
}

main().catch(console.error);
