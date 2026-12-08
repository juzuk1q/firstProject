const express = require('express');
const db = require('./db');
const Book = require('./models/Book');
const Author = require('./models/Author');
const Category = require('./models/Category');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Проверка корректности числового ID в параметрах маршрута
const validateId = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Некорректный формат ID' });
  }
  next();
};

// ===================== BOOKS ENDPOINTS =====================

// GET /api/books - все книги с пагинацией и фильтрами
app.get('/api/books', async (req, res, next) => {
  try {
    const { page, limit, author_id, category_id, search } = req.query;
    const result = await Book.findAll({ page, limit, author_id, category_id, search });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/books/:id - конкретная книга
app.get('/api/books/:id', validateId, async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }
    res.json(book);
  } catch (err) {
    next(err);
  }
});

// POST /api/books - создание книги
app.post('/api/books', async (req, res, next) => {
  try {
    const { title, author_id, category_id, isbn, year } = req.body;
    if (!title || !author_id || !isbn || !year) {
      return res.status(400).json({
        error: 'Поля title, author_id, isbn и year обязательны'
      });
    }

    const parsedYear = Number(year);
    if (!Number.isInteger(parsedYear) || parsedYear < 1000 || parsedYear > new Date().getFullYear() + 1) {
      return res.status(400).json({ error: 'Некорректный год издания' });
    }

    const created = await Book.create({
      title: String(title).trim(),
      author_id: Number(author_id),
      category_id: category_id ? Number(category_id) : null,
      isbn: String(isbn).trim(),
      year: parsedYear
    });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// PUT /api/books/:id - обновление книги
app.put('/api/books/:id', validateId, async (req, res, next) => {
  try {
    const { title, author_id, category_id, isbn, year } = req.body;
    if (!title || !author_id || !isbn || !year) {
      return res.status(400).json({
        error: 'Поля title, author_id, isbn и year обязательны'
      });
    }

    const updated = await Book.update(req.params.id, {
      title: String(title).trim(),
      author_id: Number(author_id),
      category_id: category_id !== undefined ? (category_id ? Number(category_id) : null) : undefined,
      isbn: String(isbn).trim(),
      year: Number(year)
    });

    if (!updated) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/books/:id - удаление книги
app.delete('/api/books/:id', validateId, async (req, res, next) => {
  try {
    const deleted = await Book.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }
    res.json({ message: 'Книга успешно удалена', book: deleted });
  } catch (err) {
    next(err);
  }
});

// ===================== AUTHORS ENDPOINTS =====================

// GET /api/authors - все авторы с пагинацией
app.get('/api/authors', async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await Author.findAll({ page, limit });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/authors/:id - конкретный автор
app.get('/api/authors/:id', validateId, async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Автор не найден' });
    }
    res.json(author);
  } catch (err) {
    next(err);
  }
});

// GET /api/authors/:id/books - автор с его книгами
app.get('/api/authors/:id/books', validateId, async (req, res, next) => {
  try {
    const authorWithBooks = await Author.findWithBooks(req.params.id);
    if (!authorWithBooks) {
      return res.status(404).json({ error: 'Автор не найден' });
    }
    res.json(authorWithBooks);
  } catch (err) {
    next(err);
  }
});

// POST /api/authors - создание автора
app.post('/api/authors', async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Поле name обязательно' });
    }
    const created = await Author.create({
      name: String(name).trim(),
      bio: bio ? String(bio).trim() : ''
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// PUT /api/authors/:id - обновление автора
app.put('/api/authors/:id', validateId, async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Поле name обязательно' });
    }
    const updated = await Author.update(req.params.id, {
      name: String(name).trim(),
      bio: bio !== undefined ? String(bio).trim() : undefined
    });
    if (!updated) {
      return res.status(404).json({ error: 'Автор не найден' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/authors/:id - удаление автора
app.delete('/api/authors/:id', validateId, async (req, res, next) => {
  try {
    const deleted = await Author.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Автор не найден' });
    }
    res.json({ message: 'Автор успешно удален', author: deleted });
  } catch (err) {
    next(err);
  }
});

// ===================== CATEGORIES ENDPOINTS =====================

// GET /api/categories - все категории
app.get('/api/categories', async (req, res, next) => {
  try {
    const categories = await Category.findAll();
    res.json({ data: categories });
  } catch (err) {
    next(err);
  }
});

// POST /api/categories - создание категории
app.post('/api/categories', async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Поле name обязательно' });
    }
    const created = await Category.create({
      name: String(name).trim(),
      description: description ? String(description).trim() : ''
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// Обработка несуществующих маршрутов
app.use((req, res) => {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.originalUrl} не найден` });
});

// Централизованная обработка ошибок базы данных и приложения
app.use((err, req, res, next) => {
  console.error('[DB/Server Error]:', err.message);

  if (err.code === 'SQLITE_CONSTRAINT' || (err.message && err.message.includes('SQLITE_CONSTRAINT'))) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({
        error: 'Нарушение уникальности данных (запись с таким ключом уже существует)'
      });
    }
    if (err.message.includes('FOREIGN KEY')) {
      return res.status(400).json({
        error: 'Нарушение ссылочной целостности: указанный author_id или category_id не существует'
      });
    }
    return res.status(400).json({ error: 'Ошибка ограничения базы данных' });
  }

  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Library DB API server running on http://localhost:${PORT}`);
  });
}

module.exports = { app, db };
