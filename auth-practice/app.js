require('dotenv').config();
const express = require('express');
const db = require('./db');
const authRoutes = require('./routes/auth');
const protectedRoutes = require('./routes/protected');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Маршруты аутентификации и защищенные ресурсы
app.use('/api/auth', authRoutes);
app.use('/api/protected', protectedRoutes);

// Обработка 404
app.use((req, res) => {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.originalUrl} не найден` });
});

// Централизованная обработка ошибок
app.use((err, req, res, next) => {
  console.error('[Auth API Error]:', err.message);

  if (err.code === 'SQLITE_CONSTRAINT' || (err.message && err.message.includes('UNIQUE'))) {
    return res.status(409).json({ error: 'Пользователь с таким email уже существует' });
  }

  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Auth Practice API running on http://localhost:${PORT}`);
  });
}

module.exports = { app, db };
