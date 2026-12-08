/**
 * Миграция создания таблицы books (книги) со связями на authors и categories
 */
exports.up = function (knex) {
  return knex.schema.createTable('books', (table) => {
    table.increments('id').primary();
    table.string('title', 255).notNullable();
    table
      .integer('author_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('authors')
      .onDelete('CASCADE');
    table
      .integer('category_id')
      .unsigned()
      .nullable()
      .references('id')
      .inTable('categories')
      .onDelete('SET NULL');
    table.string('isbn', 50).notNullable().unique();
    table.integer('year').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Индексы для ускорения фильтрации и соединений
    table.index(['author_id'], 'idx_books_author_id');
    table.index(['category_id'], 'idx_books_category_id');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('books');
};
