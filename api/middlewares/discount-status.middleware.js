const prisma = require("../config/db");

const syncDiscountStatuses = async () => {
  const now = new Date();

  await prisma.discount.updateMany({
    where: { status: "ACTIVE", endDate: { lt: now } },
    data: { status: "EXPIRED" },
  });

  await prisma.discount.updateMany({
    where: {
      status: "INACTIVE",
      startDate: { lte: now },
      OR: [{ endDate: null }, { endDate: { gt: now } }],
    },
    data: { status: "ACTIVE" },
  });
};

module.exports = syncDiscountStatuses;
