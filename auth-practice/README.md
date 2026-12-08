## Установка и запуск

```bash
npm install
npm run migrate
npm start
```

Опционально скопируйте `.env.example` в `.env` и задайте собственный `JWT_SECRET`.

## API Endpoints

### Аутентификация (`/api/auth`)

| Метод | Маршрут | Доступ | Описание |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Публичный | Регистрация нового пользователя (хеширование пароля bcrypt + выдача JWT) |
| `POST` | `/api/auth/login` | Публичный | Вход в систему и получение JWT |
| `GET` | `/api/auth/me` | Авторизованный | Получение данных текущего пользователя |

### Защищенные маршруты (`/api/protected`)

| Метод | Маршрут | Доступ | Описание |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/protected` | Любой авторизованный | Базовый защищенный маршрут |
| `GET` | `/api/protected/profile` | Любой авторизованный | Профиль текущего пользователя |
| `PUT` | `/api/protected/profile` | Любой авторизованный | Обновление email или пароля |
| `GET` | `/api/protected/admin` | Только `admin` | Панель администратора |
| `GET` | `/api/protected/users` | Только `admin` | Список всех пользователей |

## Пример ответа при логине

```json
{
  "message": "Вход выполнен успешно",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "role": "user",
    "created_at": "2026-12-08 03:45:00",
    "updated_at": "2026-12-08 03:45:00"
  }
}
```

Коллекция тестовых запросов находится в файле `requests.http`.
