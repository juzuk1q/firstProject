const knex = require('knex');
const config = require('./knexfile');

// Настройка подключения к SQLite базе данных через Knex.js
const db = knex(config.development);

module.exports = db;
