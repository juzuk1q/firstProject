/**
 * Миграция создания таблицы authors (авторы)
 */
exports.up = function (knex) {
  return knex.schema.createTable('authors', (table) => {
    table.increments('id').primary();
    table.string('name', 255).notNullable();
    table.text('bio').defaultTo('');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('authors');
};
