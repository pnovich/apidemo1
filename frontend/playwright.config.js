import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:5173',
    locale: 'en-US',
    browserName: 'chromium',
  },
  webServer: [
    {
      command: 'java -jar target/todo-backend-0.0.1-SNAPSHOT.jar --server.port=18080',
      cwd: fileURLToPath(new URL('../backend/', import.meta.url)),
      url: 'http://localhost:18080/api/todos',
      timeout: 60_000,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --host localhost --port 5173 --strictPort',
      url: 'http://localhost:5173',
      env: { VITE_API_URL: 'http://localhost:18080' },
      timeout: 30_000,
      reuseExistingServer: false,
    },
  ],
});
