# Todo Demo

Мінімальний навчальний full-stack To-Do застосунок: React + Redux Toolkit + Material UI у `frontend/`, Spring Boot + Java 17 + H2 у `backend/`.

## Запуск локально

1. Потрібні JDK 17, Node.js і npm. Maven окремо встановлювати не треба: бекенд має Maven Wrapper.
2. У терміналі запусти бекенд: див. [backend/README.md](backend/README.md). API доступне на `http://localhost:8080`.
3. В іншому терміналі запусти фронтенд: див. [frontend/README.md](frontend/README.md). UI доступний на `http://localhost:5173`.

Бекенд додає три приклади Todo при старті, якщо H2 база порожня. Якщо API недоступне, фронтенд переходить на локальні дані в `localStorage`; кнопка «Повторити підключення» завантажує дані бекенду й замінює локальний список після успішної відповіді.
