import { createInterface } from 'readline/promises';
import os from 'node:os';
import { argParser } from './utils/argParser.js';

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

  await prompt(rl, workingDir);
}

main().catch(console.error);

async function prompt(rl, workingDir) {
  try {
    const answer = await rl.question('> ');
    await argParser(answer, workingDir, () => exit(rl));
    await prompt(rl, workingDir);
  } catch (error) {
    console.error(error);
    rl.close();
  }
}

function exit(rl) {
  rl.close();
}
