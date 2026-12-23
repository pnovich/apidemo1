# Backend

## Вимоги

- JDK 17

## Запуск

З кореня `backend/` виконай у Windows:

```bash
mvnw.cmd spring-boot:run
```

На першому запуску wrapper автоматично завантажить потрібну версію Maven. Для Linux/macOS використовуй `./mvnw spring-boot:run`.

API працює на `http://localhost:8080`. H2 — in-memory база; консоль доступна за адресою `http://localhost:8080/h2-console`.

## API

- `GET /api/todos` — усі задачі
- `GET /api/todos/page?page=0&size=10` — сторінка задач
- `POST /api/todos` — створити (`{"title":"Read a book","completed":false}`)
- `PUT /api/todos/{id}` — оновити назву та статус
- `DELETE /api/todos/{id}` — видалити

Три приклади додаються при запуску, лише якщо таблиця порожня.
