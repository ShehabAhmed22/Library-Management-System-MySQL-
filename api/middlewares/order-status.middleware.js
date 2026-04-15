const prisma = require("../config/db");

/**
 * Auto-finish RESERVED orders whose reservedUntil has passed.
 * Stock is NOT reduced for FINISHED orders.
 * Called by Vercel cron or manually via route.
 */
const syncReservedOrders = async () => {
  const now = new Date();

  // Find all RESERVED orders that have expired
  const expiredReservations = await prisma.order.findMany({
    where: {
      status: "RESERVED",
      reservedUntil: { lt: now },
    },
    select: { id: true },
  });

  if (expiredReservations.length === 0) return { finished: 0 };

  const ids = expiredReservations.map((o) => o.id);

  // Mark them as FINISHED (no stock change needed — stock was never reduced)
  const result = await prisma.order.updateMany({
    where: { id: { in: ids } },
    data: { status: "FINISHED" },
  });

  console.log(
    `[CRON] ${now.toISOString()} - FINISHED ${result.count} expired RESERVED orders`,
  );

  return { finished: result.count };
};

module.exports = syncReservedOrders;
