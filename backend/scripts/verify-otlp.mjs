import http from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

const received = [];
const receiver = http.createServer((req, res) => {
  received.push({ path: req.url, auth: req.headers.authorization });
  req.resume();
  res.writeHead(200, { 'Content-Type': 'application/x-protobuf' });
  res.end();
});
receiver.listen(0, '127.0.0.1');
await once(receiver, 'listening');
const endpoint = `http://127.0.0.1:${receiver.address().port}/otlp`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function run(cloud) {
  const env = { ...process.env, SERVER_PORT: '0' };
  delete env.SPRING_PROFILES_ACTIVE;
  delete env.GRAFANA_OTLP_ENDPOINT;
  delete env.GRAFANA_OTLP_AUTH;
  if (cloud) Object.assign(env, {
    SPRING_PROFILES_ACTIVE: 'cloud', GRAFANA_OTLP_ENDPOINT: endpoint,
    GRAFANA_OTLP_AUTH: 'Basic dGVzdDp0ZXN0', MANAGEMENT_OTLP_METRICS_EXPORT_STEP: '1s',
  });
  const child = spawn('java', ['-jar', 'target/todo-backend-0.0.1-SNAPSHOT.jar'], { env });
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk; });
  child.stderr.on('data', (chunk) => { output += chunk; });
  try {
    let port;
    for (let i = 0; i < 300; i++) {
      port = output.match(/Tomcat started on port (\d+)/)?.[1];
      if (port && output.includes('Started TodoApplication')) break;
      if (child.exitCode !== null) throw new Error(output.slice(-4000));
      await sleep(100);
    }
    if (!port) throw new Error(`Startup timed out: ${output.slice(-4000)}`);
    const base = `http://localhost:${port}`;
    await fetch(`${base}/api/todos`);
    if (cloud) {
      const result = await fetch(`${base}/api/todos/performance`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'webvitals.LCP', value: 123 }),
      });
      if (result.status !== 204) throw new Error(`Browser measurement: ${result.status}`);
      const metrics = await fetch(`${base}/actuator/metrics/frontend.performance`);
      if (metrics.status !== 200) throw new Error(`Browser metric: ${metrics.status}`);
      for (let i = 0; i < 200 && !['/otlp/v1/metrics', '/otlp/v1/traces'].every((p) => received.some((r) => r.path === p)); i++) await sleep(100);
      for (const path of ['/otlp/v1/metrics', '/otlp/v1/traces']) {
        if (!received.some((r) => r.path === path && r.auth === 'Basic dGVzdDp0ZXN0')) throw new Error(`Missing ${path}: ${JSON.stringify(received)}\n${output.slice(-3000)}`);
      }
    } else {
      await sleep(1500);
      if (received.length) throw new Error('Default profile exported telemetry');
    }
  } finally {
    if (child.exitCode === null) {
      child.kill();
      await once(child, 'exit').catch(() => {});
    }
  }
}

try {
  await run(false);
  await run(true);
  console.log('Default mode and local OTLP metrics/traces export verified.');
} finally {
  receiver.close();
}
