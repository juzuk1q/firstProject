/**
 * Миграция создания таблицы categories (категории)
 */
exports.up = function (knex) {
  return knex.schema.createTable('categories', (table) => {
    table.increments('id').primary();
    table.string('name', 255).notNullable().unique();
    table.text('description').defaultTo('');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('categories');
};
