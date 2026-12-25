const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 正在启动【华南·山海全域自驾工坊】全栈系统...');

// 1. Start Server
const serverProcess = spawn('node', ['server.js'], {
  cwd: path.resolve(__dirname, 'server'),
  stdio: 'inherit',
  env: { ...process.env, PORT: '3099' }
});

// 2. Start Client
const clientProcess = spawn('npx', ['vite', '--port', '5199', '--host'], {
  cwd: path.resolve(__dirname, 'client'),
  stdio: 'inherit',
});

function cleanup() {
  console.log('\n🛑 正在停止全栈服务...');
  serverProcess.kill();
  clientProcess.kill();
  process.exit();
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
