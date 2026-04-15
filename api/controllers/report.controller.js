const prisma = require("../config/db");

// Get Daily Report
exports.getDailyReport = async (req, res) => {
  try {
    const { date } = req.query; // Format: YYYY-MM-DD

    let startDate, endDate;

    if (date) {
      startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
    } else {
      // Default to today
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date();
      endDate.setHours(23, 59, 59, 999);
    }

    // Sales Invoices (PAID only)
    const salesInvoices = await prisma.saleInvoice.findMany({
      where: {
        status: "PAID",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        invoiceItems: true,
      },
    });

    const salesCount = salesInvoices.length;
    const salesTotal = salesInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );
    const salesItemsCount = salesInvoices.reduce(
      (sum, inv) =>
        sum + inv.invoiceItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Purchase Invoices (SUCCESS only)
    const purchaseInvoices = await prisma.purchaseInvoice.findMany({
      where: {
        status: "SUCCESS",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        invoiceItems: true,
      },
    });

    const purchaseCount = purchaseInvoices.length;
    const purchaseTotal = purchaseInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );
    const purchaseItemsCount = purchaseInvoices.reduce(
      (sum, inv) =>
        sum + inv.invoiceItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Return Invoices (SUCCESS only)
    const returnInvoices = await prisma.returnInvoice.findMany({
      where: {
        status: "SUCCESS",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        invoiceItems: true,
      },
    });

    const returnCount = returnInvoices.length;
    const returnTotal = returnInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );
    const returnItemsCount = returnInvoices.reduce(
      (sum, inv) =>
        sum + inv.invoiceItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Orders (CONFIRMED only)
    const orders = await prisma.order.findMany({
      where: {
        status: "CONFIRMED",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        orderItems: true,
      },
    });

    const ordersCount = orders.length;
    const ordersTotal = orders.reduce(
      (sum, order) => sum + parseFloat(order.totalPrice),
      0,
    );
    const ordersItemsCount = orders.reduce(
      (sum, order) =>
        sum + order.orderItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Calculate net profit/loss
    const totalRevenue = salesTotal + ordersTotal;
    const totalExpense = purchaseTotal - returnTotal; // Returns reduce expense
    const netProfit = totalRevenue - totalExpense;

    res.status(200).json({
      date: startDate.toISOString().split("T")[0],
      summary: {
        totalRevenue,
        totalExpense,
        netProfit,
        totalTransactions:
          salesCount + purchaseCount + returnCount + ordersCount,
      },
      sales: {
        count: salesCount,
        total: salesTotal,
        itemsSold: salesItemsCount,
      },
      purchases: {
        count: purchaseCount,
        total: purchaseTotal,
        itemsPurchased: purchaseItemsCount,
      },
      returns: {
        count: returnCount,
        total: returnTotal,
        itemsReturned: returnItemsCount,
      },
      orders: {
        count: ordersCount,
        total: ordersTotal,
        itemsOrdered: ordersItemsCount,
      },
    });
  } catch (error) {
    console.error("Daily report error:", error);
    res.status(500).json({
      message: "Error generating daily report",
      error: error.message,
    });
  }
};

// Get Monthly Report
exports.getMonthlyReport = async (req, res) => {
  try {
    const { year, month } = req.query; // year: 2024, month: 1-12

    const currentYear = year ? parseInt(year) : new Date().getFullYear();
    const currentMonth = month ? parseInt(month) - 1 : new Date().getMonth();

    const startDate = new Date(currentYear, currentMonth, 1);
    const endDate = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999);

    // Sales Invoices
    const salesInvoices = await prisma.saleInvoice.findMany({
      where: {
        status: "PAID",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        invoiceItems: true,
      },
    });

    const salesCount = salesInvoices.length;
    const salesTotal = salesInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );
    const salesItemsCount = salesInvoices.reduce(
      (sum, inv) =>
        sum + inv.invoiceItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Purchase Invoices
    const purchaseInvoices = await prisma.purchaseInvoice.findMany({
      where: {
        status: "SUCCESS",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        invoiceItems: true,
      },
    });

    const purchaseCount = purchaseInvoices.length;
    const purchaseTotal = purchaseInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );
    const purchaseItemsCount = purchaseInvoices.reduce(
      (sum, inv) =>
        sum + inv.invoiceItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Return Invoices
    const returnInvoices = await prisma.returnInvoice.findMany({
      where: {
        status: "SUCCESS",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        invoiceItems: true,
      },
    });

    const returnCount = returnInvoices.length;
    const returnTotal = returnInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );
    const returnItemsCount = returnInvoices.reduce(
      (sum, inv) =>
        sum + inv.invoiceItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Orders
    const orders = await prisma.order.findMany({
      where: {
        status: "CONFIRMED",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        orderItems: true,
      },
    });

    const ordersCount = orders.length;
    const ordersTotal = orders.reduce(
      (sum, order) => sum + parseFloat(order.totalPrice),
      0,
    );
    const ordersItemsCount = orders.reduce(
      (sum, order) =>
        sum + order.orderItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Day-by-day breakdown
    const daysInMonth = endDate.getDate();
    const dailyBreakdown = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const dayStart = new Date(currentYear, currentMonth, day, 0, 0, 0, 0);
      const dayEnd = new Date(currentYear, currentMonth, day, 23, 59, 59, 999);

      const daySales = salesInvoices.filter(
        (inv) => inv.createdAt >= dayStart && inv.createdAt <= dayEnd,
      );
      const dayPurchases = purchaseInvoices.filter(
        (inv) => inv.createdAt >= dayStart && inv.createdAt <= dayEnd,
      );
      const dayReturns = returnInvoices.filter(
        (inv) => inv.createdAt >= dayStart && inv.createdAt <= dayEnd,
      );
      const dayOrders = orders.filter(
        (order) => order.createdAt >= dayStart && order.createdAt <= dayEnd,
      );

      const daySalesTotal = daySales.reduce(
        (sum, inv) => sum + parseFloat(inv.totalAmount),
        0,
      );
      const dayPurchasesTotal = dayPurchases.reduce(
        (sum, inv) => sum + parseFloat(inv.totalAmount),
        0,
      );
      const dayReturnsTotal = dayReturns.reduce(
        (sum, inv) => sum + parseFloat(inv.totalAmount),
        0,
      );
      const dayOrdersTotal = dayOrders.reduce(
        (sum, order) => sum + parseFloat(order.totalPrice),
        0,
      );

      dailyBreakdown.push({
        day,
        date: dayStart.toISOString().split("T")[0],
        sales: { count: daySales.length, total: daySalesTotal },
        purchases: { count: dayPurchases.length, total: dayPurchasesTotal },
        returns: { count: dayReturns.length, total: dayReturnsTotal },
        orders: { count: dayOrders.length, total: dayOrdersTotal },
        revenue: daySalesTotal + dayOrdersTotal,
        expense: dayPurchasesTotal - dayReturnsTotal,
      });
    }

    const totalRevenue = salesTotal + ordersTotal;
    const totalExpense = purchaseTotal - returnTotal;
    const netProfit = totalRevenue - totalExpense;

    res.status(200).json({
      period: {
        year: currentYear,
        month: currentMonth + 1,
        monthName: startDate.toLocaleString("default", { month: "long" }),
      },
      summary: {
        totalRevenue,
        totalExpense,
        netProfit,
        totalTransactions:
          salesCount + purchaseCount + returnCount + ordersCount,
      },
      sales: {
        count: salesCount,
        total: salesTotal,
        itemsSold: salesItemsCount,
      },
      purchases: {
        count: purchaseCount,
        total: purchaseTotal,
        itemsPurchased: purchaseItemsCount,
      },
      returns: {
        count: returnCount,
        total: returnTotal,
        itemsReturned: returnItemsCount,
      },
      orders: {
        count: ordersCount,
        total: ordersTotal,
        itemsOrdered: ordersItemsCount,
      },
      dailyBreakdown,
    });
  } catch (error) {
    console.error("Monthly report error:", error);
    res.status(500).json({
      message: "Error generating monthly report",
      error: error.message,
    });
  }
};

// Get Yearly Report
exports.getYearlyReport = async (req, res) => {
  try {
    const { year } = req.query;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    // Sales Invoices
    const salesInvoices = await prisma.saleInvoice.findMany({
      where: {
        status: "PAID",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        invoiceItems: true,
      },
    });

    const salesCount = salesInvoices.length;
    const salesTotal = salesInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );
    const salesItemsCount = salesInvoices.reduce(
      (sum, inv) =>
        sum + inv.invoiceItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Purchase Invoices
    const purchaseInvoices = await prisma.purchaseInvoice.findMany({
      where: {
        status: "SUCCESS",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        invoiceItems: true,
      },
    });

    const purchaseCount = purchaseInvoices.length;
    const purchaseTotal = purchaseInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );
    const purchaseItemsCount = purchaseInvoices.reduce(
      (sum, inv) =>
        sum + inv.invoiceItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Return Invoices
    const returnInvoices = await prisma.returnInvoice.findMany({
      where: {
        status: "SUCCESS",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        invoiceItems: true,
      },
    });

    const returnCount = returnInvoices.length;
    const returnTotal = returnInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );
    const returnItemsCount = returnInvoices.reduce(
      (sum, inv) =>
        sum + inv.invoiceItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Orders
    const orders = await prisma.order.findMany({
      where: {
        status: "CONFIRMED",
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        orderItems: true,
      },
    });

    const ordersCount = orders.length;
    const ordersTotal = orders.reduce(
      (sum, order) => sum + parseFloat(order.totalPrice),
      0,
    );
    const ordersItemsCount = orders.reduce(
      (sum, order) =>
        sum + order.orderItems.reduce((s, item) => s + item.quantity, 0),
      0,
    );

    // Month-by-month breakdown
    const monthlyBreakdown = [];

    for (let month = 0; month < 12; month++) {
      const monthStart = new Date(currentYear, month, 1);
      const monthEnd = new Date(currentYear, month + 1, 0, 23, 59, 59, 999);

      const monthSales = salesInvoices.filter(
        (inv) => inv.createdAt >= monthStart && inv.createdAt <= monthEnd,
      );
      const monthPurchases = purchaseInvoices.filter(
        (inv) => inv.createdAt >= monthStart && inv.createdAt <= monthEnd,
      );
      const monthReturns = returnInvoices.filter(
        (inv) => inv.createdAt >= monthStart && inv.createdAt <= monthEnd,
      );
      const monthOrders = orders.filter(
        (order) => order.createdAt >= monthStart && order.createdAt <= monthEnd,
      );

      const monthSalesTotal = monthSales.reduce(
        (sum, inv) => sum + parseFloat(inv.totalAmount),
        0,
      );
      const monthPurchasesTotal = monthPurchases.reduce(
        (sum, inv) => sum + parseFloat(inv.totalAmount),
        0,
      );
      const monthReturnsTotal = monthReturns.reduce(
        (sum, inv) => sum + parseFloat(inv.totalAmount),
        0,
      );
      const monthOrdersTotal = monthOrders.reduce(
        (sum, order) => sum + parseFloat(order.totalPrice),
        0,
      );

      monthlyBreakdown.push({
        month: month + 1,
        monthName: monthStart.toLocaleString("default", { month: "long" }),
        sales: { count: monthSales.length, total: monthSalesTotal },
        purchases: { count: monthPurchases.length, total: monthPurchasesTotal },
        returns: { count: monthReturns.length, total: monthReturnsTotal },
        orders: { count: monthOrders.length, total: monthOrdersTotal },
        revenue: monthSalesTotal + monthOrdersTotal,
        expense: monthPurchasesTotal - monthReturnsTotal,
      });
    }

    const totalRevenue = salesTotal + ordersTotal;
    const totalExpense = purchaseTotal - returnTotal;
    const netProfit = totalRevenue - totalExpense;

    res.status(200).json({
      year: currentYear,
      summary: {
        totalRevenue,
        totalExpense,
        netProfit,
        totalTransactions:
          salesCount + purchaseCount + returnCount + ordersCount,
      },
      sales: {
        count: salesCount,
        total: salesTotal,
        itemsSold: salesItemsCount,
      },
      purchases: {
        count: purchaseCount,
        total: purchaseTotal,
        itemsPurchased: purchaseItemsCount,
      },
      returns: {
        count: returnCount,
        total: returnTotal,
        itemsReturned: returnItemsCount,
      },
      orders: {
        count: ordersCount,
        total: ordersTotal,
        itemsOrdered: ordersItemsCount,
      },
      monthlyBreakdown,
    });
  } catch (error) {
    console.error("Yearly report error:", error);
    res.status(500).json({
      message: "Error generating yearly report",
      error: error.message,
    });
  }
};

// Get Top Selling Products
exports.getTopSellingProducts = async (req, res) => {
  try {
    const { startDate, endDate, limit = 10 } = req.query;

    const where = {
      invoice: {
        status: "PAID",
        ...(startDate || endDate
          ? {
              createdAt: {
                ...(startDate && { gte: new Date(startDate) }),
                ...(endDate && { lte: new Date(endDate) }),
              },
            }
          : {}),
      },
    };

    // Get all sale invoice items
    const saleItems = await prisma.saleInvoiceItem.findMany({
      where,
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
    });

    // Group by product and calculate totals
    const productStats = {};

    saleItems.forEach((item) => {
      const productId = item.productId;

      if (!productStats[productId]) {
        productStats[productId] = {
          product: item.product,
          totalQuantity: 0,
          totalRevenue: 0,
          transactionCount: 0,
        };
      }

      productStats[productId].totalQuantity += item.quantity;
      productStats[productId].totalRevenue += parseFloat(item.totalPrice);
      productStats[productId].transactionCount += 1;
    });

    // Convert to array and sort by quantity sold
    const topProducts = Object.values(productStats)
      .sort((a, b) => b.totalQuantity - a.totalQuantity)
      .slice(0, parseInt(limit));

    res.status(200).json({
      data: topProducts,
    });
  } catch (error) {
    console.error("Top selling products error:", error);
    res.status(500).json({
      message: "Error fetching top selling products",
      error: error.message,
    });
  }
};

// Get Low Stock Products
exports.getLowStockProducts = async (req, res) => {
  try {
    const { threshold = 10 } = req.query;

    const products = await prisma.product.findMany({
      where: {
        stockQuantity: {
          lte: parseInt(threshold),
        },
      },
      include: {
        category: true,
      },
      orderBy: {
        stockQuantity: "asc",
      },
    });

    res.status(200).json({
      threshold: parseInt(threshold),
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Low stock products error:", error);
    res.status(500).json({
      message: "Error fetching low stock products",
      error: error.message,
    });
  }
};

// Get Custom Date Range Report
exports.getCustomRangeReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        message: "Both startDate and endDate are required (format: YYYY-MM-DD)",
      });
    }

    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    // Sales Invoices
    const salesInvoices = await prisma.saleInvoice.findMany({
      where: {
        status: "PAID",
        createdAt: { gte: start, lte: end },
      },
      include: { invoiceItems: true },
    });

    const salesCount = salesInvoices.length;
    const salesTotal = salesInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );

    // Purchase Invoices
    const purchaseInvoices = await prisma.purchaseInvoice.findMany({
      where: {
        status: "SUCCESS",
        createdAt: { gte: start, lte: end },
      },
      include: { invoiceItems: true },
    });

    const purchaseCount = purchaseInvoices.length;
    const purchaseTotal = purchaseInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );

    // Return Invoices
    const returnInvoices = await prisma.returnInvoice.findMany({
      where: {
        status: "SUCCESS",
        createdAt: { gte: start, lte: end },
      },
      include: { invoiceItems: true },
    });

    const returnCount = returnInvoices.length;
    const returnTotal = returnInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalAmount),
      0,
    );

    // Orders
    const orders = await prisma.order.findMany({
      where: {
        status: "CONFIRMED",
        createdAt: { gte: start, lte: end },
      },
      include: { orderItems: true },
    });

    const ordersCount = orders.length;
    const ordersTotal = orders.reduce(
      (sum, order) => sum + parseFloat(order.totalPrice),
      0,
    );

    const totalRevenue = salesTotal + ordersTotal;
    const totalExpense = purchaseTotal - returnTotal;
    const netProfit = totalRevenue - totalExpense;

    res.status(200).json({
      period: {
        startDate: start.toISOString().split("T")[0],
        endDate: end.toISOString().split("T")[0],
      },
      summary: {
        totalRevenue,
        totalExpense,
        netProfit,
        totalTransactions:
          salesCount + purchaseCount + returnCount + ordersCount,
      },
      sales: { count: salesCount, total: salesTotal },
      purchases: { count: purchaseCount, total: purchaseTotal },
      returns: { count: returnCount, total: returnTotal },
      orders: { count: ordersCount, total: ordersTotal },
    });
  } catch (error) {
    console.error("Custom range report error:", error);
    res.status(500).json({
      message: "Error generating custom range report",
      error: error.message,
    });
  }
};

// Get Statistics Overview (NEW)
exports.getStatisticsOverview = async (req, res) => {
  try {
    // Get total counts
    const totalUsers = await prisma.user.count();
    const totalCustomers = await prisma.customer.count();
    const totalSuppliers = await prisma.supplier.count();
    const totalProducts = await prisma.product.count();
    const totalCategories = await prisma.category.count();

    // Get users by role
    const usersByRole = await prisma.user.groupBy({
      by: ["role"],
      _count: {
        role: true,
      },
    });

    // Get low stock count
    const lowStockCount = await prisma.product.count({
      where: {
        stockQuantity: {
          lte: 10,
        },
      },
    });

    // Get out of stock count
    const outOfStockCount = await prisma.product.count({
      where: {
        stockQuantity: 0,
      },
    });

    // Get recent registrations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentUsers = await prisma.user.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    const recentCustomers = await prisma.customer.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    const recentSuppliers = await prisma.supplier.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    res.status(200).json({
      totals: {
        users: totalUsers,
        customers: totalCustomers,
        suppliers: totalSuppliers,
        products: totalProducts,
        categories: totalCategories,
      },
      usersByRole: usersByRole.map((item) => ({
        role: item.role,
        count: item._count.role,
      })),
      inventory: {
        lowStock: lowStockCount,
        outOfStock: outOfStockCount,
      },
      recent: {
        users: recentUsers,
        customers: recentCustomers,
        suppliers: recentSuppliers,
      },
    });
  } catch (error) {
    console.error("Statistics overview error:", error);
    res.status(500).json({
      message: "Error fetching statistics overview",
      error: error.message,
    });
  }
};
