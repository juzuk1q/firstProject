const db = require('../db');

/**
 * Модель для работы с таблицей categories
 */
const Category = {
  async findAll() {
    return db('categories').select('*').orderBy('id', 'asc');
  },

  async findById(id) {
    return db('categories').where({ id: Number(id) }).first();
  },

  async create({ name, description = '' }) {
    const [insertedId] = await db('categories').insert({ name, description });
    return this.findById(insertedId);
  }
};

module.exports = Category;
