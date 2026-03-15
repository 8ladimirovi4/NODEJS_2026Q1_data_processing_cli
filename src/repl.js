import { argParser } from './utils/argParser.js';

export async function startRepl(rl, workingDir) {
  try {
    const answer = await rl.question('> ');
    await argParser(answer, workingDir, () => exit(rl));
    await startRepl(rl, workingDir);
  } catch (error) {
    console.error(error);
    rl.close();
  }
}

function exit(rl) {
  rl.close();
}
