const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-jwt-secret-key';

/**
 * Middleware аутентификации: проверяет JWT токен в заголовке Authorization: Bearer <token>
 * и добавляет декодированные данные пользователя в req.user
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Требуется аутентификация: отсутствует заголовок Authorization Bearer'
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Токен не предоставлен' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role
    };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Срок действия токена истек' });
    }
    return res.status(401).json({ error: 'Недействительный токен' });
  }
};

/**
 * Middleware авторизации: проверяет, что роль пользователя входит в список разрешенных
 */
const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Пользователь не аутентифицирован' });
  }

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      error: 'Доступ запрещен: недостаточно прав для выполнения операции',
      requiredRoles: allowedRoles,
      currentRole: req.user.role
    });
  }

  next();
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  JWT_SECRET
};
