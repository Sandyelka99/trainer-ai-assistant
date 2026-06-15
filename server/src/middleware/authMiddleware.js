const { verifyToken } = require('../utils/jwt');
const prisma = require('../lib/prisma');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized. Token missing.' });
    }

    const token = authHeader.replace('Bearer ', '').trim();
    const payload = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
    });

    if (!user || user.status !== 'active') {
      return res.status(401).json({ error: 'Unauthorized. Invalid user.' });
    }

    req.user = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Unauthorized. Invalid token.' });
  }
}

module.exports = {
  authenticate,
};
