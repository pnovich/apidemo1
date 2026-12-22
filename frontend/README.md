# Frontend

## Вимоги

- Node.js 20.19+ або 22.12+
- pnpm (or npm)

## Запуск

З кореня `frontend/` виконай:

```bash
pnpm install
pnpm dev
```

Відкрий `http://localhost:5173`. За замовчуванням API очікується на `http://localhost:8080`. За потреби адресу можна змінити через `VITE_API_URL` у локальному `.env.local`.

## Перевірка production-збірки

```bash
pnpm build
```
