# Backend

## Requirements

- JDK 17

## Run

From the `backend/` directory, run on Windows:

```bash
mvnw.cmd spring-boot:run
```

On the first run, the wrapper automatically downloads the required Maven version. On Linux or macOS, use `./mvnw spring-boot:run`.

The API runs at `http://localhost:8080`. H2 is an in-memory database; its console is available at `http://localhost:8080/h2-console`.

## API

- `GET /api/todos` — list all todos
- `GET /api/todos/page?page=0&size=10` — get a page of todos
- `POST /api/todos` — create a todo (`{"title":"Read a book","completed":false}`)
- `PUT /api/todos/{id}` — update the title and completion status
- `DELETE /api/todos/{id}` — delete a todo

Three sample todos are added on startup only if the table is empty.

## Local metrics

With the backend running, open `http://localhost:8080/actuator/metrics` to list
available metrics. Append a metric name, such as `/actuator/metrics/jvm.memory.used`,
to inspect its values. Prometheus-format metrics are available at
`http://localhost:8080/actuator/prometheus`.

## Request tracing

Request logs include `traceId` and `spanId` from Micrometer Tracing and
OpenTelemetry. The `X-Trace-ID` response header identifies the request trace.
Local sampling is set to 100%. Trace storage is not configured by default.

## Optional Grafana Cloud export

OTLP export is disabled by default. To enable it, activate the `cloud` Spring
profile and supply these environment variables to the backend.

- `GRAFANA_OTLP_ENDPOINT` is the base OTLP URL from the Grafana Cloud
  OpenTelemetry connection page, including `/otlp` when provided. Omit a
  trailing slash.
- `GRAFANA_OTLP_AUTH` is the complete authorization value, `Basic ` followed by
  the Base64 encoding of `instance-id:access-policy-token`.

Set `SPRING_PROFILES_ACTIVE=cloud` to enable the profile. The profile sends
metrics and traces to the `/v1/metrics` and `/v1/traces` paths and accepts browser
performance measurements. Use a token with metrics and traces write permissions.
Keep the authorization value outside the repository and frontend build.
Remove the profile to return to local-only operation. Logs remain local.

To verify export without a Grafana account, build the JAR with
`mvnw.cmd -DskipTests package` and run `node scripts/verify-otlp.mjs` from
`backend/`. The script starts a local OTLP receiver and checks both the default
and cloud profiles.

## Errors and request logs

API errors return a `code` and `requestId` in JSON. The same request ID is
included in the `X-Request-ID` response header and the request log. Logs record
the method, path, status and elapsed time. Unexpected errors are logged with
their stack trace and return `INTERNAL_ERROR` to the client.
