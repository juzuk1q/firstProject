const db = require('../db');

/**
 * Модель/репозиторий для работы с таблицей books
 */
const Book = {
  /**
   * Получить все книги с пагинацией и опциональной фильтрацией
   */
  async findAll({ page = 1, limit = 10, author_id, category_id, search } = {}) {
    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (safePage - 1) * safeLimit;

    const baseQuery = db('books')
      .leftJoin('authors', 'books.author_id', 'authors.id')
      .leftJoin('categories', 'books.category_id', 'categories.id');

    if (author_id) {
      baseQuery.where('books.author_id', Number(author_id));
    }
    if (category_id) {
      baseQuery.where('books.category_id', Number(category_id));
    }
    if (search) {
      baseQuery.where((builder) => {
        builder
          .where('books.title', 'like', `%${search}%`)
          .orWhere('books.isbn', 'like', `%${search}%`);
      });
    }

    const [{ count }] = await baseQuery.clone().count('books.id as count');
    const total = Number(count);

    const data = await baseQuery
      .clone()
      .select(
        'books.*',
        'authors.name as author_name',
        'categories.name as category_name'
      )
      .orderBy('books.id', 'asc')
      .limit(safeLimit)
      .offset(offset);

    return {
      data,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit)
      }
    };
  },

  /**
   * Найти книгу по ID
   */
  async findById(id) {
    return db('books')
      .leftJoin('authors', 'books.author_id', 'authors.id')
      .leftJoin('categories', 'books.category_id', 'categories.id')
      .select(
        'books.*',
        'authors.name as author_name',
        'categories.name as category_name'
      )
      .where('books.id', Number(id))
      .first();
  },

  /**
   * Создать новую книгу
   */
  async create({ title, author_id, category_id = null, isbn, year }) {
    const [insertedId] = await db('books').insert({
      title,
      author_id,
      category_id,
      isbn,
      year
    });
    return this.findById(insertedId);
  },

  /**
   * Обновить книгу по ID
   */
  async update(id, { title, author_id, category_id, isbn, year }) {
    const payload = { updated_at: db.fn.now() };
    if (title !== undefined) payload.title = title;
    if (author_id !== undefined) payload.author_id = author_id;
    if (category_id !== undefined) payload.category_id = category_id;
    if (isbn !== undefined) payload.isbn = isbn;
    if (year !== undefined) payload.year = year;

    const updatedCount = await db('books')
      .where({ id: Number(id) })
      .update(payload);

    if (!updatedCount) return null;
    return this.findById(id);
  },

  /**
   * Удалить книгу по ID
   */
  async delete(id) {
    const book = await this.findById(id);
    if (!book) return null;
    await db('books').where({ id: Number(id) }).del();
    return book;
  }
};

module.exports = Book;
