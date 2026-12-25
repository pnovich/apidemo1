# Todo Demo

A minimal educational full-stack To-Do application: React, Redux Toolkit, and Material UI in `frontend/`; Spring Boot, Java 17, and H2 in `backend/`.

## Run locally

1. You need JDK 17, Node.js, and npm. Maven does not need to be installed separately; the backend includes the Maven Wrapper.
2. Start the backend in a terminal; see [backend/README.md](backend/README.md). The API is available at `http://localhost:8080`.
3. Start the frontend in another terminal; see [frontend/README.md](frontend/README.md). The UI is available at `http://localhost:5173`.

The backend adds three sample todos on startup if the H2 database is empty. If the API is unavailable, the frontend falls back to local data in `localStorage`. The “Retry connection” button loads backend data and replaces the local list after a successful response.

See [Testing and observability](test_metrics.md) for test commands, expected
results, logs, traces, metrics and optional Grafana Cloud export.
