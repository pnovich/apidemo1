# Backend

## Вимоги

- JDK 17
- Maven 3.8+

## Запуск

З кореня `backend/` виконай:

```bash
mvn spring-boot:run
```

API працює на `http://localhost:8080`. H2 — in-memory база; консоль доступна за адресою `http://localhost:8080/h2-console`.

## API

- `GET /api/todos` — усі задачі
- `GET /api/todos/page?page=0&size=10` — сторінка задач
- `POST /api/todos` — створити (`{"title":"Read a book","completed":false}`)
- `PUT /api/todos/{id}` — оновити назву та статус
- `DELETE /api/todos/{id}` — видалити

Три приклади додаються при запуску, лише якщо таблиця порожня.

