const { spawn } = require('node:child_process');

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

const npm = resolveNpmRunner();
let shuttingDown = false;
let frontend = null;
let backend = null;

function prefixStream(stream, prefix) {
  let buffered = '';

  stream.on('data', (chunk) => {
    buffered += chunk.toString();
    const lines = buffered.split(/\r?\n/);
    buffered = lines.pop() ?? '';

    for (const line of lines) {
      if (line.trim().length > 0) {
        process.stdout.write(`${prefix}${line}\n`);
      }
    }
  });

  stream.on('end', () => {
    if (buffered.trim().length > 0) {
      process.stdout.write(`${prefix}${buffered}\n`);
    }
  });
}

function stopChild(child, signal = 'SIGTERM') {
  if (!child || child.killed || child.exitCode !== null) {
    return;
  }

  try {
    child.kill(signal);
  } catch {
    // Best effort shutdown.
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  stopChild(frontend);
  stopChild(backend);

  setTimeout(() => {
    stopChild(frontend, 'SIGKILL');
    stopChild(backend, 'SIGKILL');
    process.exit(exitCode);
  }, 250).unref();
}

function wireLifecycle(child, name) {
  child.on('error', (error) => {
    process.stderr.write(`[dev:all] ${name} failed to start: ${error.message}\n`);
    shutdown(1);
  });

  child.on('exit', (code, signal) => {
    if (shuttingDown) {
      return;
    }

    if (signal) {
      process.stderr.write(`[dev:all] ${name} exited from signal ${signal}.\n`);
      shutdown(1);
      return;
    }

    if ((code ?? 0) !== 0) {
      process.stderr.write(`[dev:all] ${name} exited with code ${code}.\n`);
      shutdown(code ?? 1);
      return;
    }

    process.stderr.write(`[dev:all] ${name} stopped.\n`);
    shutdown(0);
  });
}

function startBackend() {
  const args = npm.buildArgs(['run', 'server']);
  backend = spawn(npm.command, args, {
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  prefixStream(backend.stdout, '[api] ');
  prefixStream(backend.stderr, '[api] ');
  wireLifecycle(backend, 'backend');
}

function startFrontend() {
  const args = npm.buildArgs(['run', 'start:smart']);
  frontend = spawn(npm.command, args, {
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  prefixStream(frontend.stdout, '[web] ');
  prefixStream(frontend.stderr, '[web] ');
  wireLifecycle(frontend, 'frontend');
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

process.stdout.write('[dev:all] Starting backend, then frontend...\n');
startBackend();
setTimeout(() => {
  if (!shuttingDown) {
    startFrontend();
  }
}, 1200);
