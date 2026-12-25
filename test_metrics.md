# Testing and observability

This guide covers the Todo Demo test suites, local metrics, request logs,
tracing, browser performance measurements, and optional Grafana Cloud export.
Run commands from the directory indicated in each section.

## Prerequisites

- JDK 17 or newer compatible JDK, Node.js 20.19+ or 22.12+, and npm.
- The Maven Wrapper in `backend/`. A separate Maven installation is unnecessary.
- Free ports 5173 and 18080 for E2E tests. Local development also uses 8080.

Install frontend dependencies and the Playwright browser once after cloning
or when the lockfile or browser version changes. From `frontend/`:

```bash
npm ci
npx playwright install chromium
```

## Recommended test order

1. Run backend tests and generate the JaCoCo report. From `backend/` on Windows
   PowerShell:

   ```powershell
   .\mvnw.cmd verify
   ```

   On Linux or macOS, use `./mvnw verify`. Expect all tests to pass and the
   report at `target/site/jacoco/index.html`. Tests use an in-memory H2 database.

2. Run frontend unit tests and coverage. From `frontend/`:

   ```bash
   npm run coverage
   npm run build
   ```

   Expect Vitest to pass and Vite to create `dist/`. Open
   `coverage/index.html` for the HTML report. Coverage currently includes the
   title validation and API modules. A bundle-size warning may appear during
   the build without failing it.

3. Run the browser test from `frontend/`:

   ```bash
   npm run test:e2e
   ```

   The command builds the backend with the Maven Wrapper and starts the JAR on
   port 18080 and Vite on port 5173. Playwright creates, completes, reloads and
   deletes a todo, and checks that the browser and backend share a trace ID.
   Expect `1 passed`. Playwright stops the servers after the run. Stop any
   development servers using those ports before starting E2E.

## Inspect a running application

Start the backend from `backend/` in one terminal:

```powershell
.\mvnw.cmd spring-boot:run
```

On Linux or macOS, use `./mvnw spring-boot:run`. Start the frontend from
`frontend/` in another terminal with `npm run dev`, then open
`http://localhost:5173`. The backend listens on port 8080. H2 data is in memory
and is recreated when the backend restarts.

### Metrics

- `http://localhost:8080/actuator/health` reports application health.
- `http://localhost:8080/actuator/metrics` lists available Micrometer metrics.
- `http://localhost:8080/actuator/metrics/jvm.memory.used` shows a metric's
  measurements and available tags. Try `http.server.requests` after making
  HTTP requests to the application.
- `http://localhost:8080/actuator/prometheus` returns Prometheus-format text.
  No Prometheus server or Docker is required to inspect this output.

### Logs and traces

Each backend request is logged to the terminal with its method, path, status,
duration, request ID, trace ID and span ID. API errors return a JSON `code` and
`requestId`; the response also includes `X-Request-ID` and, when tracing is
active, `X-Trace-ID`. Unexpected errors are logged with a stack trace.

The frontend sends W3C `traceparent` with API requests. Match its trace ID to
the backend log or the `X-Trace-ID` response header in browser developer tools.
Local sampling is 100%. Actuator does not store complete traces. A trace
backend is needed to browse full traces over time.

### Browser performance

Open the browser developer console and enable debug messages to see Web Vitals
and `api.duration` reports. Web Vitals include CLS, FCP, INP, LCP and TTFB when
the browser provides them. CLS is a score and the other values are in
milliseconds. API requests also appear as `api.request` measures in the
browser Performance panel. A request report includes its trace ID and status.

## Optional Grafana Cloud export

Export and browser reporting to the backend are off by default. Local Actuator
metrics, request logs and browser console measurements still work.

To enable export later, set `GRAFANA_OTLP_ENDPOINT` to the base OTLP URL shown
in your Grafana Cloud OpenTelemetry connection details, without a trailing
slash. Set `GRAFANA_OTLP_AUTH` to the complete `Basic ` authorization value
followed by the Base64 encoding of `instance-id:access-policy-token`. Set
`SPRING_PROFILES_ACTIVE=cloud` for the backend process. The profile sends
metrics and traces to the base URL's `/v1/metrics` and `/v1/traces` paths.
Keep the authorization value out of source control and frontend configuration.
See [Grafana's OTLP guide](https://grafana.com/docs/grafana-cloud/send-data/otlp/send-data-otlp/)
for connection details.

To also forward browser measurements, set `VITE_BROWSER_TELEMETRY_ENABLED=true`
before starting Vite or building the frontend. The browser sends measurement
names and values to the backend, which records them as `frontend.performance`.
Restart the processes after changing these settings. Remove the profile and
frontend flag to return to local-only operation. Application logs stay local.

To verify the export pipeline without a cloud account, first build the JAR
from `backend/`:

```powershell
.\mvnw.cmd -DskipTests package
node scripts/verify-otlp.mjs
```

Use `./mvnw -DskipTests package` on Linux or macOS. The script starts a local
OTLP receiver, checks that the default profile does not export, and verifies
metrics and traces from the cloud profile. Expect
`Default mode and local OTLP metrics/traces export verified.` This does not
verify connectivity to a real Grafana Cloud account.
