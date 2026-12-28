const prisma = require("../lib/prisma.js");

exports.deleteLike = async (likeId, userId) => {
  return await prisma.likes.delete({
    where: {
      id: likeId,
      userId,
    },
  });
};
