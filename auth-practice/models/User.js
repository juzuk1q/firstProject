const bcrypt = require('bcryptjs');
const db = require('../db');

const SALT_ROUNDS = 10;
const ALLOWED_ROLES = ['user', 'admin'];

/**
 * Убирает password_hash перед отправкой объекта пользователя клиенту
 */
const sanitizeUser = (user) => {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
};

/**
 * Модель пользователя (models/User.js)
 */
const User = {
  ALLOWED_ROLES,

  /**
   * Создание пользователя с хешированием пароля через bcrypt
   */
  async create({ email, password, role = 'user' }) {
    const normalizedEmail = String(email).trim().toLowerCase();
    const safeRole = ALLOWED_ROLES.includes(role) ? role : 'user';
    const password_hash = await bcrypt.hash(String(password), SALT_ROUNDS);

    const [insertedId] = await db('users').insert({
      email: normalizedEmail,
      password_hash,
      role: safeRole
    });

    const created = await db('users').where({ id: insertedId }).first();
    return sanitizeUser(created);
  },

  /**
   * Поиск пользователя по email (включая password_hash для проверки логина)
   */
  async findByEmail(email) {
    const normalizedEmail = String(email).trim().toLowerCase();
    return db('users').where({ email: normalizedEmail }).first();
  },

  /**
   * Поиск пользователя по ID (без password_hash)
   */
  async findById(id) {
    const user = await db('users').where({ id: Number(id) }).first();
    return sanitizeUser(user);
  },

  /**
   * Получение всех пользователей (без password_hash)
   */
  async findAll() {
    const users = await db('users').select('*').orderBy('id', 'asc');
    return users.map(sanitizeUser);
  },

  /**
   * Проверка совпадения открытого пароля с bcrypt-хешем
   */
  async verifyPassword(plainPassword, passwordHash) {
    return bcrypt.compare(String(plainPassword), String(passwordHash));
  },

  /**
   * Обновление данных пользователя (email, role, password)
   */
  async update(id, { email, password, role }) {
    const payload = { updated_at: db.fn.now() };

    if (email !== undefined) {
      payload.email = String(email).trim().toLowerCase();
    }
    if (role !== undefined && ALLOWED_ROLES.includes(role)) {
      payload.role = role;
    }
    if (password !== undefined) {
      payload.password_hash = await bcrypt.hash(String(password), SALT_ROUNDS);
    }

    const updated = await db('users').where({ id: Number(id) }).update(payload);
    if (!updated) return null;
    return this.findById(id);
  }
};

module.exports = User;
