import "./reports.css";
import { useState, useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  AlertTriangle,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

// Components
import { ApiErrorBoundary } from "../../../components/error/ApiErrorBoundary";
import { ComponentLoader } from "../../../components/loading/ComponentLoader";
import { DataLoader } from "../../../components/loading/DataLoader";

// Context && React-Query
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";
import {
  useGetStatisticsOverview,
  useGetDailyReport,
  useGetMonthlyReport,
  useGetYearlyReport,
  useGetTopSellingProducts,
  useGetLowStockProducts,
} from "../../../store/report/report.slice";

function Reports() {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State for date selection
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch data
  const { data: statistics, isLoading: statsLoading } =
    useGetStatisticsOverview();
  const { data: dailyReport, isLoading: dailyLoading } =
    useGetDailyReport(selectedDate);
  const { data: monthlyReport, isLoading: monthlyLoading } =
    useGetMonthlyReport(selectedYear, selectedMonth);
  const { data: yearlyReport, isLoading: yearlyLoading } =
    useGetYearlyReport(selectedYear);
  const { data: topProducts, isLoading: topProductsLoading } =
    useGetTopSellingProducts(null, null, 5);
  const { data: lowStockProducts, isLoading: lowStockLoading } =
    useGetLowStockProducts(10);

  // Chart colors based on theme
  const chartColors = useMemo(
    () => ({
      primary: theme.colors.primary,
      secondary: theme.colors.secondary,
      success: theme.colors.success,
      error: theme.colors.error,
      warning: theme.colors.warning,
      info: theme.colors.info,
    }),
    [theme],
  );

  const pieColors = [
    chartColors.primary,
    chartColors.secondary,
    chartColors.success,
    chartColors.warning,
    chartColors.info,
  ];

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);
  };

  // Statistics cards data
  const statsCards = useMemo(() => {
    if (!statistics) return [];
    return [
      {
        title: t("Total Users"),
        value: statistics.totals.users,
        icon: Users,
        color: chartColors.primary,
        change: `+${statistics.recent.users} ${t("this month")}`,
      },
      {
        title: t("Total Customers"),
        value: statistics.totals.customers,
        icon: Users,
        color: chartColors.secondary,
        change: `+${statistics.recent.customers} ${t("this month")}`,
      },
      {
        title: t("Total Suppliers"),
        value: statistics.totals.suppliers,
        icon: Package,
        color: chartColors.success,
        change: `+${statistics.recent.suppliers} ${t("this month")}`,
      },
      {
        title: t("Total Products"),
        value: statistics.totals.products,
        icon: ShoppingCart,
        color: chartColors.info,
        change: `${statistics.inventory.lowStock} ${t("low stock")}`,
      },
    ];
  }, [statistics, chartColors, t]);

  // Render loading state
  if (statsLoading) {
    return (
      <div className="reports-page">
        <ComponentLoader />
      </div>
    );
  }

  return (
    <ApiErrorBoundary>
      <div
        className="reports-page"
        style={{
          background: theme.colors.background,
          color: theme.colors.text,
        }}
      >
        {/* Header */}
        <div className="reports-header">
          <div className="reports-header-content">
            <div className="reports-title-section">
              <BarChart3 size={32} color={theme.colors.primary} />
              <h1
                className="reports-title"
                style={{ color: theme.colors.text }}
              >
                {t("Business Analytics & Reports")}
              </h1>
            </div>
            <p
              className="reports-subtitle"
              style={{ color: theme.colors.textSecondary }}
            >
              {t("Comprehensive insights into your business performance")}
            </p>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-cards-grid">
          {statsCards.map((card, index) => (
            <div
              key={index}
              className="stat-card"
              style={{
                background: theme.colors.surface,
                borderColor: theme.colors.border,
              }}
            >
              <div
                className="stat-card-icon"
                style={{ background: `${card.color}15` }}
              >
                <card.icon size={24} color={card.color} />
              </div>
              <div className="stat-card-content">
                <p
                  className="stat-card-title"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {card.title}
                </p>
                <h3
                  className="stat-card-value"
                  style={{ color: theme.colors.text }}
                >
                  {card.value.toLocaleString()}
                </h3>
                <p
                  className="stat-card-change"
                  style={{ color: theme.colors.textMuted }}
                >
                  {card.change}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="reports-tabs">
          {["overview", "daily", "monthly", "yearly"].map((tab) => (
            <button
              key={tab}
              className={`tab-button ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
              style={{
                background:
                  activeTab === tab
                    ? theme.colors.primary
                    : theme.colors.surface,
                color: activeTab === tab ? "#fff" : theme.colors.text,
                borderColor: theme.colors.border,
              }}
            >
              {t(tab.charAt(0).toUpperCase() + tab.slice(1))}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="reports-content">
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="overview-tab">
              {/* User Distribution */}
              {statistics && (
                <div
                  className="chart-card"
                  style={{
                    background: theme.colors.surface,
                    borderColor: theme.colors.border,
                  }}
                >
                  <div className="chart-header">
                    <h3 style={{ color: theme.colors.text }}>
                      {t("User Distribution by Role")}
                    </h3>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statistics.usersByRole}
                        dataKey="count"
                        nameKey="role"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label
                      >
                        {statistics.usersByRole.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={pieColors[index % pieColors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: theme.colors.surface,
                          border: `1px solid ${theme.colors.border}`,
                          borderRadius: "8px",
                          color: theme.colors.text,
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Top Selling Products */}
              {topProductsLoading ? (
                <DataLoader />
              ) : topProducts && topProducts.data?.length > 0 ? (
                <div
                  className="chart-card"
                  style={{
                    background: theme.colors.surface,
                    borderColor: theme.colors.border,
                  }}
                >
                  <div className="chart-header">
                    <h3 style={{ color: theme.colors.text }}>
                      {t("Top 5 Selling Products")}
                    </h3>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topProducts.data}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={theme.colors.border}
                      />
                      <XAxis
                        dataKey="product.name"
                        stroke={theme.colors.textSecondary}
                        angle={-45}
                        textAnchor="end"
                        height={100}
                      />
                      <YAxis stroke={theme.colors.textSecondary} />
                      <Tooltip
                        contentStyle={{
                          background: theme.colors.surface,
                          border: `1px solid ${theme.colors.border}`,
                          borderRadius: "8px",
                          color: theme.colors.text,
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="totalQuantity"
                        fill={chartColors.primary}
                        name={t("Quantity Sold")}
                      />
                      <Bar
                        dataKey="totalRevenue"
                        fill={chartColors.success}
                        name={t("Revenue")}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : null}

              {/* Low Stock Alert */}
              {lowStockLoading ? (
                <DataLoader />
              ) : lowStockProducts && lowStockProducts.data?.length > 0 ? (
                <div
                  className="alert-card"
                  style={{
                    background: theme.colors.surface,
                    borderColor: theme.colors.warning,
                  }}
                >
                  <div className="alert-header">
                    <AlertTriangle size={24} color={theme.colors.warning} />
                    <h3 style={{ color: theme.colors.text }}>
                      {t("Low Stock Alert")}
                    </h3>
                  </div>
                  <div className="low-stock-list">
                    {lowStockProducts.data.slice(0, 5).map((product) => (
                      <div
                        key={product.id}
                        className="low-stock-item"
                        style={{
                          borderBottom: `1px solid ${theme.colors.border}`,
                        }}
                      >
                        <div>
                          <p style={{ color: theme.colors.text }}>
                            {product.name}
                          </p>
                          <p style={{ color: theme.colors.textMuted }}>
                            {product.category.name}
                          </p>
                        </div>
                        <span
                          className="stock-badge"
                          style={{
                            background: theme.colors.errorLight,
                            color: theme.colors.error,
                          }}
                        >
                          {product.stockQuantity} {t("left")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Daily Tab */}
          {activeTab === "daily" && (
            <div className="daily-tab">
              <div
                className="date-selector"
                style={{
                  background: theme.colors.surface,
                  borderColor: theme.colors.border,
                }}
              >
                <Calendar size={20} color={theme.colors.primary} />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  style={{
                    background: theme.colors.background,
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                  }}
                />
              </div>

              {dailyLoading ? (
                <DataLoader />
              ) : dailyReport ? (
                <>
                  <div className="summary-cards">
                    <SummaryCard
                      title={t("Revenue")}
                      value={formatCurrency(dailyReport.summary.totalRevenue)}
                      icon={TrendingUp}
                      color={chartColors.success}
                      theme={theme}
                    />
                    <SummaryCard
                      title={t("Expenses")}
                      value={formatCurrency(dailyReport.summary.totalExpense)}
                      icon={TrendingDown}
                      color={chartColors.error}
                      theme={theme}
                    />
                    <SummaryCard
                      title={t("Net Profit")}
                      value={formatCurrency(dailyReport.summary.netProfit)}
                      icon={DollarSign}
                      color={chartColors.primary}
                      theme={theme}
                    />
                    <SummaryCard
                      title={t("Transactions")}
                      value={dailyReport.summary.totalTransactions}
                      icon={ShoppingCart}
                      color={chartColors.info}
                      theme={theme}
                    />
                  </div>

                  <div className="breakdown-grid">
                    <BreakdownCard
                      title={t("Sales")}
                      data={dailyReport.sales}
                      color={chartColors.success}
                      theme={theme}
                      t={t}
                    />
                    <BreakdownCard
                      title={t("Purchases")}
                      data={dailyReport.purchases}
                      color={chartColors.warning}
                      theme={theme}
                      t={t}
                    />
                    <BreakdownCard
                      title={t("Returns")}
                      data={dailyReport.returns}
                      color={chartColors.error}
                      theme={theme}
                      t={t}
                    />
                    <BreakdownCard
                      title={t("Orders")}
                      data={dailyReport.orders}
                      color={chartColors.info}
                      theme={theme}
                      t={t}
                    />
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* Monthly Tab */}
          {activeTab === "monthly" && (
            <div className="monthly-tab">
              <div
                className="month-selector"
                style={{
                  background: theme.colors.surface,
                  borderColor: theme.colors.border,
                }}
              >
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  style={{
                    background: theme.colors.background,
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                  }}
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(2024, i).toLocaleString("default", {
                        month: "long",
                      })}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  style={{
                    background: theme.colors.background,
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                  }}
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <option key={i} value={new Date().getFullYear() - i}>
                      {new Date().getFullYear() - i}
                    </option>
                  ))}
                </select>
              </div>

              {monthlyLoading ? (
                <DataLoader />
              ) : monthlyReport ? (
                <>
                  <div className="summary-cards">
                    <SummaryCard
                      title={t("Revenue")}
                      value={formatCurrency(monthlyReport.summary.totalRevenue)}
                      icon={TrendingUp}
                      color={chartColors.success}
                      theme={theme}
                    />
                    <SummaryCard
                      title={t("Expenses")}
                      value={formatCurrency(monthlyReport.summary.totalExpense)}
                      icon={TrendingDown}
                      color={chartColors.error}
                      theme={theme}
                    />
                    <SummaryCard
                      title={t("Net Profit")}
                      value={formatCurrency(monthlyReport.summary.netProfit)}
                      icon={DollarSign}
                      color={chartColors.primary}
                      theme={theme}
                    />
                    <SummaryCard
                      title={t("Transactions")}
                      value={monthlyReport.summary.totalTransactions}
                      icon={ShoppingCart}
                      color={chartColors.info}
                      theme={theme}
                    />
                  </div>

                  <div
                    className="chart-card"
                    style={{
                      background: theme.colors.surface,
                      borderColor: theme.colors.border,
                    }}
                  >
                    <div className="chart-header">
                      <h3 style={{ color: theme.colors.text }}>
                        {t("Daily Revenue & Expense Trend")}
                      </h3>
                    </div>
                    <ResponsiveContainer width="100%" height={400}>
                      <AreaChart data={monthlyReport.dailyBreakdown}>
                        <defs>
                          <linearGradient
                            id="colorRevenue"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor={chartColors.success}
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor={chartColors.success}
                              stopOpacity={0}
                            />
                          </linearGradient>
                          <linearGradient
                            id="colorExpense"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor={chartColors.error}
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor={chartColors.error}
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={theme.colors.border}
                        />
                        <XAxis
                          dataKey="day"
                          stroke={theme.colors.textSecondary}
                        />
                        <YAxis stroke={theme.colors.textSecondary} />
                        <Tooltip
                          contentStyle={{
                            background: theme.colors.surface,
                            border: `1px solid ${theme.colors.border}`,
                            borderRadius: "8px",
                            color: theme.colors.text,
                          }}
                        />
                        <Legend />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke={chartColors.success}
                          fillOpacity={1}
                          fill="url(#colorRevenue)"
                          name={t("Revenue")}
                        />
                        <Area
                          type="monotone"
                          dataKey="expense"
                          stroke={chartColors.error}
                          fillOpacity={1}
                          fill="url(#colorExpense)"
                          name={t("Expense")}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* Yearly Tab */}
          {activeTab === "yearly" && (
            <div className="yearly-tab">
              <div
                className="year-selector"
                style={{
                  background: theme.colors.surface,
                  borderColor: theme.colors.border,
                }}
              >
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  style={{
                    background: theme.colors.background,
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                  }}
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <option key={i} value={new Date().getFullYear() - i}>
                      {new Date().getFullYear() - i}
                    </option>
                  ))}
                </select>
              </div>

              {yearlyLoading ? (
                <DataLoader />
              ) : yearlyReport ? (
                <>
                  <div className="summary-cards">
                    <SummaryCard
                      title={t("Revenue")}
                      value={formatCurrency(yearlyReport.summary.totalRevenue)}
                      icon={TrendingUp}
                      color={chartColors.success}
                      theme={theme}
                    />
                    <SummaryCard
                      title={t("Expenses")}
                      value={formatCurrency(yearlyReport.summary.totalExpense)}
                      icon={TrendingDown}
                      color={chartColors.error}
                      theme={theme}
                    />
                    <SummaryCard
                      title={t("Net Profit")}
                      value={formatCurrency(yearlyReport.summary.netProfit)}
                      icon={DollarSign}
                      color={chartColors.primary}
                      theme={theme}
                    />
                    <SummaryCard
                      title={t("Transactions")}
                      value={yearlyReport.summary.totalTransactions}
                      icon={ShoppingCart}
                      color={chartColors.info}
                      theme={theme}
                    />
                  </div>

                  <div
                    className="chart-card"
                    style={{
                      background: theme.colors.surface,
                      borderColor: theme.colors.border,
                    }}
                  >
                    <div className="chart-header">
                      <h3 style={{ color: theme.colors.text }}>
                        {t("Monthly Revenue & Expense Trend")}
                      </h3>
                    </div>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={yearlyReport.monthlyBreakdown}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={theme.colors.border}
                        />
                        <XAxis
                          dataKey="monthName"
                          stroke={theme.colors.textSecondary}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis stroke={theme.colors.textSecondary} />
                        <Tooltip
                          contentStyle={{
                            background: theme.colors.surface,
                            border: `1px solid ${theme.colors.border}`,
                            borderRadius: "8px",
                            color: theme.colors.text,
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke={chartColors.success}
                          strokeWidth={3}
                          name={t("Revenue")}
                        />
                        <Line
                          type="monotone"
                          dataKey="expense"
                          stroke={chartColors.error}
                          strokeWidth={3}
                          name={t("Expense")}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </ApiErrorBoundary>
  );
}

// Helper Components
const SummaryCard = ({ title, value, icon: Icon, color, theme }) => (
  <div
    className="summary-card"
    style={{
      background: theme.colors.surface,
      borderColor: theme.colors.border,
    }}
  >
    <div className="summary-card-icon" style={{ background: `${color}15` }}>
      <Icon size={24} color={color} />
    </div>
    <div className="summary-card-content">
      <p style={{ color: theme.colors.textSecondary }}>{title}</p>
      <h3 style={{ color: theme.colors.text }}>{value}</h3>
    </div>
  </div>
);

const BreakdownCard = ({ title, data, color, theme, t }) => (
  <div
    className="breakdown-card"
    style={{
      background: theme.colors.surface,
      borderColor: theme.colors.border,
      borderLeftColor: color,
    }}
  >
    <h4 style={{ color: theme.colors.text }}>{title}</h4>
    <div className="breakdown-stats">
      <div className="breakdown-stat">
        <span style={{ color: theme.colors.textSecondary }}>
          {t("Count:")}{" "}
        </span>
        <span style={{ color: theme.colors.text }}>{data.count}</span>
      </div>
      <div className="breakdown-stat">
        <span style={{ color: theme.colors.textSecondary }}>
          {t("Total:")}{" "}
        </span>
        <span style={{ color: theme.colors.text }}>
          {new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
          }).format(data.total)}
        </span>
      </div>
      {data.itemsSold !== undefined && (
        <div className="breakdown-stat">
          <span style={{ color: theme.colors.textSecondary }}>
            {t("Items:")}{" "}
          </span>
          <span style={{ color: theme.colors.text }}>
            {data.itemsSold ||
              data.itemsPurchased ||
              data.itemsReturned ||
              data.itemsOrdered}
          </span>
        </div>
      )}
    </div>
  </div>
);

export default Reports;
