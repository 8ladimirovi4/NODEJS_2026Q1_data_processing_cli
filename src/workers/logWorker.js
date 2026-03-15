import { parentPort } from 'node:worker_threads';

parentPort.on('message', (msg) => {
  if (msg.type === 'chunk') {
    const stats = processChunk(msg.lines);
    parentPort.postMessage({ type: 'result', stats });
  }
});

function processChunk(lines) {
  const stats = {
    total: 0,
    levels: {},
    status: { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 },
    pathCounts: {},
    responseTimeSum: 0,
  };

  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 7) continue;

    const [, level, , statusCode, responseTimeMs, , path] = parts;
    const statusNum = parseInt(statusCode, 10);
    const responseTime = parseInt(responseTimeMs, 10);

    if (isNaN(statusNum) || isNaN(responseTime)) continue;

    stats.total++;
    stats.levels[level] = (stats.levels[level] || 0) + 1;

    const statusClass = Math.floor(statusNum / 100) + 'xx';
    if (stats.status[statusClass] !== undefined) {
      stats.status[statusClass]++;
    }

    stats.pathCounts[path] = (stats.pathCounts[path] || 0) + 1;
    stats.responseTimeSum += responseTime;
  }

  return stats;
}
