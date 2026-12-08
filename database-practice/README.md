## Структура базы данных

- **`authors`** - авторы (`id`, `name`, `bio`, `created_at`)
- **`categories`** - категории (`id`, `name` UNIQUE, `description`)
- **`books`** - книги (`id`, `title`, `author_id` → `authors.id`, `category_id` → `categories.id`, `isbn` UNIQUE, `year`, `created_at`, `updated_at`)

Связи:
- `authors (1) -> (N) books` (`ON DELETE CASCADE`)
- `categories (1) -> (N) books` (`ON DELETE SET NULL`)

## Установка и запуск

```bash
npm install
npm run migrate
npm run seed
npm start
```

Сервер запустится по адресу `http://localhost:3000`.

## API Endpoints

| Метод | Маршрут | Описание |
| :--- | :--- | :--- |
| `GET` | `/api/books` | Получить список книг с пагинацией (`?page=1&limit=10&author_id=&category_id=&search=`) |
| `GET` | `/api/books/:id` | Получить книгу по ID |
| `POST` | `/api/books` | Создать новую книгу |
| `PUT` | `/api/books/:id` | Обновить книгу |
| `DELETE` | `/api/books/:id` | Удалить книгу |
| `GET` | `/api/authors` | Получить список авторов с пагинацией |
| `GET` | `/api/authors/:id` | Получить автора по ID |
| `GET` | `/api/authors/:id/books` | Получить автора вместе со списком его книг |
| `POST` | `/api/authors` | Создать нового автора |
| `PUT` | `/api/authors/:id` | Обновить автора |
| `DELETE` | `/api/authors/:id` | Удалить автора |
| `GET` | `/api/categories` | Получить все категории |
| `POST` | `/api/categories` | Создать новую категорию |

Примеры запросов находятся в файле `requests.http`.
