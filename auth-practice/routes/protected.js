const express = require('express');
const User = require('../models/User');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/protected - доступен любому аутентифицированному пользователю
router.get('/', authenticateToken, (req, res) => {
  res.json({
    message: 'Доступ к защищенному ресурсу разрешен',
    user: req.user
  });
});

// GET /api/protected/profile - профиль текущего пользователя
router.get('/profile', authenticateToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    res.json({ profile: user });
  } catch (err) {
    next(err);
  }
});

// PUT /api/protected/profile - обновление собственного профиля (email / password)
router.put('/profile', authenticateToken, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (password !== undefined && String(password).length < 6) {
      return res.status(400).json({ error: 'Новый пароль должен содержать минимум 6 символов' });
    }

    const updated = await User.update(req.user.userId, { email, password });
    if (!updated) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    res.json({ message: 'Профиль обновлен', user: updated });
  } catch (err) {
    next(err);
  }
});

// GET /api/protected/admin - доступен только пользователям с ролью admin
router.get('/admin', authenticateToken, authorizeRoles('admin'), (req, res) => {
  res.json({
    message: 'Добро пожаловать в панель администратора',
    admin: req.user
  });
});

// GET /api/protected/users - список всех пользователей (только для admin)
router.get('/users', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const users = await User.findAll();
    res.json({ data: users });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
