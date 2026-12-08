const db = require('../db');

/**
 * Репозиторий для работы с таблицей authors
 */
const Author = {
  /**
   * Получить список авторов с пагинацией
   */
  async findAll({ page = 1, limit = 10 } = {}) {
    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (safePage - 1) * safeLimit;

    const [{ count }] = await db('authors').count('id as count');
    const total = Number(count);

    const data = await db('authors')
      .select('*')
      .orderBy('id', 'asc')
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
   * Найти автора по ID
   */
  async findById(id) {
    return db('authors').where({ id: Number(id) }).first();
  },

  /**
   * Получить автора вместе со всеми его книгами
   */
  async findWithBooks(id) {
    const author = await this.findById(id);
    if (!author) return null;

    const books = await db('books')
      .leftJoin('categories', 'books.category_id', 'categories.id')
      .select('books.*', 'categories.name as category_name')
      .where('books.author_id', Number(id))
      .orderBy('books.year', 'asc');

    return {
      ...author,
      books
    };
  },

  /**
   * Создать нового автора
   */
  async create({ name, bio = '' }) {
    const [insertedId] = await db('authors').insert({ name, bio });
    return this.findById(insertedId);
  },

  /**
   * Обновить данные автора
   */
  async update(id, { name, bio }) {
    const payload = {};
    if (name !== undefined) payload.name = name;
    if (bio !== undefined) payload.bio = bio;

    const updatedCount = await db('authors')
      .where({ id: Number(id) })
      .update(payload);

    if (!updatedCount) return null;
    return this.findById(id);
  },

  /**
   * Удалить автора по ID
   */
  async delete(id) {
    const author = await this.findById(id);
    if (!author) return null;
    await db('authors').where({ id: Number(id) }).del();
    return author;
  }
};

module.exports = Author;
