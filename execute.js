const { spawn } = require('child_process');
const path = require('path');

function run(script) {
  const child = spawn('cmd.exe', ['/c', script], {
    cwd: __dirname,
    detached: true,
    stdio: 'ignore'
  });
  child.unref();
  console.log(`Spawned ${script}`);
}

run('start_backend.bat');
setTimeout(() => {
  run('start_frontend.bat');
}, 2000);
