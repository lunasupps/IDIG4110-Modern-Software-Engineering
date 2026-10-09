const { spawn } = require('child_process');
const path = require('path');

console.log('\x1b[36m%s\x1b[0m', '==================================================');
console.log('\x1b[36m%s\x1b[0m', '   Starting Digital Twin Platform (All Services)   ');
console.log('\x1b[36m%s\x1b[0m', '==================================================');

const processes = [];

function runService(name, command, args, cwd, colorCode) {
  const prefix = `\x1b[${colorCode}m[${name}]\x1b[0m `;
  console.log(`${prefix}Starting...`);

  const proc = spawn(command, args, {
    cwd: path.resolve(__dirname, '..', cwd),
    shell: true,
    env: { ...process.env, FORCE_COLOR: '1' },
  });

  proc.stdout.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach((line) => {
      if (line.trim()) console.log(`${prefix}${line}`);
    });
  });

  proc.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach((line) => {
      if (line.trim()) console.error(`${prefix}${line}`);
    });
  });

  proc.on('close', (code) => {
    console.log(`${prefix}Process exited with code ${code}`);
  });

  processes.push(proc);
  return proc;
}

// 1. Backend Controller
runService('BACKEND', 'npm', ['run', 'start'], 'backend/framework', '34');

// 2. Mock Telemetry Streamer (Go backend in /backend/telemetry)
setTimeout(() => {
  runService('TELEMETRY', 'go', ['run', '.'], 'backend/telemetry', '33');
}, 1500);

// 3. Frontend Web App
setTimeout(() => {
  runService('FRONTEND', 'npm', ['run', 'dev'], 'frontend', '32');
}, 1000);

// Handle graceful shutdown
function cleanExit() {
  console.log('\n\x1b[31mStopping all Digital Twin services...\x1b[0m');
  processes.forEach((proc) => {
    try {
      proc.kill();
    } catch {
      // ignore
    }
  });
  process.exit();
}

process.on('SIGINT', cleanExit);
process.on('SIGTERM', cleanExit);
