const { execSync, spawn } = require('node:child_process');

const DEFAULT_PORT = 4000;
const port = Number(process.env.AUTH_API_PORT || DEFAULT_PORT);

function killProcessOnPort(targetPort) {
  try {
    if (process.platform === 'win32') {
      const output = execSync(`netstat -ano | findstr :${targetPort}`, {
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'ignore']
      });

      const pids = output
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && /LISTENING/i.test(line))
        .map((line) => line.split(/\s+/).pop())
        .filter((value, index, self) => value && self.indexOf(value) === index)
        .filter((pid) => pid !== String(process.pid));

      for (const pid of pids) {
        try {
          execSync(`taskkill /PID ${pid} /F`, { stdio: ['ignore', 'ignore', 'ignore'] });
          console.log(`[server:start] Stopped process ${pid} on port ${targetPort}`);
        } catch {
          console.warn(`[server:start] Could not stop process ${pid} on port ${targetPort}`);
        }
      }
      return;
    }

    const pidOutput = execSync(`lsof -ti tcp:${targetPort}`, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore']
    }).trim();

    if (!pidOutput) {
      return;
    }

    const pids = pidOutput
      .split(/\r?\n/)
      .map((pid) => pid.trim())
      .filter((pid) => pid && pid !== String(process.pid));

    for (const pid of pids) {
      try {
        process.kill(Number(pid), 'SIGKILL');
        console.log(`[server:start] Stopped process ${pid} on port ${targetPort}`);
      } catch {
        console.warn(`[server:start] Could not stop process ${pid} on port ${targetPort}`);
      }
    }
  } catch {
    // No process found on port.
  }
}

function startServer() {
  killProcessOnPort(port);

  console.log(`[server:start] Launching API on port ${port}`);
  const child = spawn(process.execPath, ['server/index.js'], {
    stdio: 'inherit',
    env: process.env
  });

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

startServer();
