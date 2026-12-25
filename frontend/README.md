# Frontend

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run

From the `frontend/` directory, run:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The API is expected at `http://localhost:8080` by default. If needed, change the URL with `VITE_API_URL` in the local `.env.local` file.

## Build for production

```bash
npm run build
```

## End-to-end tests

With a JDK and Node.js installed, run the following from `frontend/`:

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

The test command builds the backend with the Maven Wrapper, then starts the
backend on port 18080 and Vite on port 5173. Playwright stops both servers when
the run ends. Keep these ports free. The backend uses an in-memory H2 database
for each run. The scenario creates, completes, reloads and deletes a todo through
the browser and checks the API responses.

## Error handling

The UI displays localized messages for rejected API requests. If the API
connection fails, the app can switch to local browser storage and displays a
local-mode notice. API failures are logged to the browser console with the
error code and request ID when available.

## Performance monitoring

The browser console reports Web Vitals and API request durations. API requests
also appear as `api.request` measures in the browser Performance panel. Each
request includes a W3C trace context. Its trace ID appears in backend logs.
Web Vitals are reported when the browser provides the relevant measurements.

To forward browser measurements to the backend, set
`VITE_BROWSER_TELEMETRY_ENABLED=true` before starting Vite or building the UI.
The backend must also run with the `cloud` profile. This sends measurement names
and values to the backend, which records them as Micrometer metrics. The flag
defaults to off. Do not put Grafana credentials in frontend environment files.
