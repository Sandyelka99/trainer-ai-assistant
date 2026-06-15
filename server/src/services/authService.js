const prisma = require('../lib/prisma');
const { comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');

async function authenticateUser(username, password) {
  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user) {
    return null;
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    return null;
  }

  return {
    token: signToken({ id: user.id, username: user.username, role: user.role }),
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    },
  };
}

module.exports = {
  authenticateUser,
};
