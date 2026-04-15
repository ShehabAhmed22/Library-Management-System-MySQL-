const prisma = require("../config/db");
const syncReservedOrders = require("../middlewares/order-status.middleware");

const updateDiscountStatuses = async (req, res) => {
  // Vercel sends this header automatically when CRON_SECRET is set
  const authHeader = req.headers["authorization"];

  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const now = new Date();

    const expiredResult = await prisma.discount.updateMany({
      where: {
        status: "ACTIVE",
        endDate: { lt: now },
      },
      data: { status: "EXPIRED" },
    });

    const activatedResult = await prisma.discount.updateMany({
      where: {
        status: "INACTIVE",
        startDate: { lte: now },
        OR: [{ endDate: null }, { endDate: { gt: now } }],
      },
      data: { status: "ACTIVE" },
    });

    console.log(
      `[CRON] ${now.toISOString()} - Expired: ${expiredResult.count}, Activated: ${activatedResult.count}`,
    );

    res.status(200).json({
      success: true,
      timestamp: now.toISOString(),
      expired: expiredResult.count,
      activated: activatedResult.count,
    });
  } catch (error) {
    console.error("[CRON] Error updating discount statuses:", error);
    res.status(500).json({ error: error.message });
  }
};

const updateOrderStatuses = async (req, res) => {
  const authHeader = req.headers["authorization"];

  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const result = await syncReservedOrders();
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    console.error("[CRON] Error syncing reserved orders:", error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { updateDiscountStatuses, updateOrderStatuses };
