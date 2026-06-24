# Work — платформа вакансий

Монорепозиторий: Spring Boot (Kotlin) + React (TypeScript).

## Структура

```
├── src/                  # Backend (Spring Boot, Kotlin)
├── frontend/             # Frontend (React + Vite)
├── gradle/               # Gradle wrapper
├── build.gradle.kts
├── start-backend.bat
└── start-frontend.bat
```

## Требования

- **JDK 17+**
- **Node.js 18+**

База данных: файловая H2 (`data/work.mv.db`) — чаты, отклики и вакансии сохраняются между перезапусками.

## Запуск

**Терминал 1 — бэкенд** (порт 5555):

```bash
start-backend.bat
# или: gradlew.bat bootRun
```

**Терминал 2 — фронтенд** (порт 5173):

```bash
cd frontend
npm install
npm run dev
```

Открыть: http://localhost:5173

## Демо-аккаунты

На экране входа выберите:

| Роль | Аккаунт |
|------|---------|
| Соискатель | Иван Петров |
| Работодатель | TechCorp |

## API

Базовый URL: `http://localhost:5555/api`

Основные эндпоинты: `/vacancies`, `/applications`, `/chats`, `/demo/users`, `/faculties`
