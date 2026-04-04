const net = require('node:net');
const { spawn } = require('node:child_process');
const { execSync } = require('node:child_process');

const HOST = '127.0.0.1';
const BASE_PORT = 4200;
const MAX_PORT = 4300;

function resolveNpmRunner() {
  const npmExecPath = process.env.npm_execpath;
  if (typeof npmExecPath === 'string' && npmExecPath.length > 0) {
    return {
      command: process.execPath,
      buildArgs: (args) => [npmExecPath, ...args]
    };
  }

  return {
    command: process.platform === 'win32' ? 'npm.cmd' : 'npm',
    buildArgs: (args) => args
  };
}

function canUsePort(port) {
  if (process.platform === 'win32') {
    try {
      const output = execSync(`netstat -ano | findstr LISTENING | findstr :${port}`, {
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'ignore']
      });

      return Promise.resolve(output.trim().length === 0);
    } catch {
      return Promise.resolve(true);
    }
  }

  return new Promise((resolve) => {
    const server = net.createServer();

    server.once('error', () => {
      resolve(false);
    });

    server.once('listening', () => {
      server.close(() => resolve(true));
    });

    server.listen(port, HOST);
  });
}

async function findAvailablePort() {
  for (let port = BASE_PORT; port <= MAX_PORT; port += 1) {
    // eslint-disable-next-line no-await-in-loop
    const available = await canUsePort(port);
    if (available) {
      return port;
    }
  }

  throw new Error(`No available port found between ${BASE_PORT} and ${MAX_PORT}.`);
}

async function start() {
  const port = await findAvailablePort();
  if (port !== BASE_PORT) {
    console.log(`[frontend:start] Port ${BASE_PORT} is busy, using ${port} instead.`);
  } else {
    console.log(`[frontend:start] Using port ${port}.`);
  }

  const npm = resolveNpmRunner();
  const args = npm.buildArgs(['run', 'start', '--', '--port', String(port)]);
  const child = spawn(npm.command, args, {
    stdio: 'inherit',
    env: process.env
  });

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

start().catch((error) => {
  console.error(`[frontend:start] Failed: ${error.message}`);
  process.exit(1);
});
