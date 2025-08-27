const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Travel Agency Platform...\n');

// Check if we're on Windows
const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

// Start server
console.log('📡 Starting backend server...');
const server = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'server'),
  stdio: 'inherit',
  shell: true
});

// Start client after a short delay
setTimeout(() => {
  console.log('🌐 Starting frontend client...');
  const client = spawn(npmCmd, ['start'], {
    cwd: path.join(__dirname, 'client'),
    stdio: 'inherit',
    shell: true
  });

  client.on('error', (error) => {
    console.error('Client error:', error);
  });
}, 3000);

server.on('error', (error) => {
  console.error('Server error:', error);
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  server.kill();
  process.exit();
});