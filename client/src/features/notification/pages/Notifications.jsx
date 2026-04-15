import { useState } from "react";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Trash2,
  Filter,
  ShoppingCart,
  Package,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

// Components
import { ComponentLoader } from "../../../components/loading/ComponentLoader";
import { DataLoader } from "../../../components/loading/DataLoader";
import { ApiErrorBoundary } from "../../../components/error/ApiErrorBoundary";

// Context
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

// React Query
import {
  useGetMyNotifications,
  useGetAllNotifications,
  useGetUnreadCount,
  useMarkAsRead,
  useMarkAllAsRead,
  useDeleteNotification,
  useDeleteAllNotifications,
} from "../../../store/notification/notification.slice";

function Notifications() {
  const { currentUser } = useAuth();
  const { theme } = useTheme();
  const { t, isRTL } = useLanguage();

  // State
  const [activeTab, setActiveTab] = useState("my");
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [filterRead, setFilterRead] = useState(undefined);
  const [filterType, setFilterType] = useState("");

  // Check if user is admin or cashier
  const isAdminOrCashier =
    currentUser?.role === "ADMIN" || currentUser?.role === "CASHIER";

  // Fetch data based on active tab
  const {
    data: myNotificationsData,
    isLoading: myLoading,
    refetch: refetchMy,
  } = useGetMyNotifications(page, limit, filterRead);

  const {
    data: allNotificationsData,
    isLoading: allLoading,
    refetch: refetchAll,
  } = useGetAllNotifications(page, limit, filterType, filterRead, {
    enabled: isAdminOrCashier && activeTab === "all",
  });

  const { data: unreadCountData } = useGetUnreadCount();

  // Mutations
  const markAsReadMutation = useMarkAsRead();
  const markAllAsReadMutation = useMarkAllAsRead();
  const deleteNotificationMutation = useDeleteNotification();
  const deleteAllNotificationsMutation = useDeleteAllNotifications();

  // Get current data based on active tab
  const currentData =
    activeTab === "my" ? myNotificationsData : allNotificationsData;
  const currentLoading = activeTab === "my" ? myLoading : allLoading;

  // Handlers
  const handleMarkAsRead = async (notificationId) => {
    try {
      await markAsReadMutation.mutateAsync(notificationId);
      toast.success(t("Notification marked as read"));
    } catch (error) {
      toast.error(
        error?.response?.data?.error ||
          t("Failed to mark notification as read"),
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadMutation.mutateAsync();
      toast.success(t("All notifications marked as read"));
    } catch (error) {
      toast.error(
        error?.response?.data?.error ||
          t("Failed to mark all notifications as read"),
      );
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    if (!window.confirm(t("Are you sure?"))) return;

    try {
      await deleteNotificationMutation.mutateAsync(notificationId);
      toast.success(t("Notification deleted successfully"));
    } catch (error) {
      toast.error(
        error?.response?.data?.error || t("Failed to delete notification"),
      );
    }
  };

  const handleDeleteAll = async () => {
    if (
      !window.confirm(t("Are you sure you want to delete all notifications?"))
    )
      return;

    try {
      await deleteAllNotificationsMutation.mutateAsync();
      toast.success(t("All notifications deleted successfully"));
      setPage(1);
    } catch (error) {
      toast.error(
        error?.response?.data?.error || t("Failed to delete all notifications"),
      );
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFilterChange = () => {
    setPage(1);
    if (activeTab === "my") {
      refetchMy();
    } else {
      refetchAll();
    }
  };

  const clearFilters = () => {
    setFilterRead(undefined);
    setFilterType("");
    setPage(1);
  };

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    switch (type) {
      case "ORDER_CREATED":
      case "ORDER_CONFIRMED":
      case "ORDER_CANCELLED":
        return ShoppingCart;
      default:
        return Bell;
    }
  };

  // Get notification color based on type
  const getNotificationColor = (type) => {
    switch (type) {
      case "ORDER_CREATED":
        return "bg-blue-500";
      case "ORDER_CONFIRMED":
        return "bg-green-500";
      case "ORDER_CANCELLED":
        return "bg-red-500";
      default:
        return "bg-purple-500";
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return t("Just now");
    if (diffMins < 60) return `${diffMins} ${t("minutes ago")}`;
    if (diffHours < 24) return `${diffHours} ${t("hours ago")}`;
    if (diffDays < 7) return `${diffDays} ${t("days ago")}`;

    return date.toLocaleDateString();
  };

  if (currentLoading && page === 1) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: theme.colors.background }}
      >
        <ComponentLoader />
      </div>
    );
  }

  return (
    <ApiErrorBoundary>
      <div
        className="min-h-screen"
        style={{
          background: theme.colors.background,
          color: theme.colors.text,
          direction: isRTL ? "rtl" : "ltr",
        }}
      >
        {/* Header with Gradient */}
        <div
          className="relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%)`,
          }}
        >
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-lg flex items-center justify-center shadow-lg">
                  <Bell size={32} className="text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                    {t("Notifications")}
                    {unreadCountData?.unreadCount > 0 && (
                      <span className="px-3 py-1 bg-red-500 text-white text-sm font-semibold rounded-full animate-pulse">
                        {unreadCountData.unreadCount}
                      </span>
                    )}
                  </h1>
                  <p className="text-white/90 mt-1">
                    {t("Stay updated with your latest activities")}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              {currentData?.data?.length > 0 && (
                <div className="flex gap-3">
                  <button
                    onClick={handleMarkAllAsRead}
                    disabled={markAllAsReadMutation.isLoading}
                    className="px-6 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-lg text-white rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                  >
                    <CheckCheck size={20} />
                    <span className="hidden sm:inline">
                      {t("Mark All Read")}
                    </span>
                  </button>

                  <button
                    onClick={handleDeleteAll}
                    disabled={deleteAllNotificationsMutation.isLoading}
                    className="px-6 py-3 bg-red-500/90 hover:bg-red-600 backdrop-blur-lg text-white rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                  >
                    <Trash2 size={20} />
                    <span className="hidden sm:inline">{t("Delete All")}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Tabs (if admin or cashier) */}
            {isAdminOrCashier && (
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setActiveTab("my");
                    setPage(1);
                  }}
                  className={`px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 ${
                    activeTab === "my"
                      ? "bg-white text-gray-900 shadow-lg scale-105"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Bell size={20} />
                  {t("My Notifications")}
                  {unreadCountData?.unreadCount > 0 && activeTab === "my" && (
                    <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                      {unreadCountData.unreadCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    setActiveTab("all");
                    setPage(1);
                  }}
                  className={`px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 ${
                    activeTab === "all"
                      ? "bg-white text-gray-900 shadow-lg scale-105"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Package size={20} />
                  {t("All Notifications")}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Main Content with Sidebar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar Filters */}
            <div className="lg:col-span-1">
              <div
                className="rounded-2xl shadow-lg overflow-hidden sticky top-6"
                style={{
                  background: theme.colors.surface,
                  borderColor: theme.colors.border,
                }}
              >
                {/* Filter Header */}
                <div
                  className="px-6 py-4 border-b flex items-center gap-3"
                  style={{
                    background: `${theme.colors.primary}10`,
                    borderColor: theme.colors.border,
                  }}
                >
                  <Filter size={20} style={{ color: theme.colors.primary }} />
                  <h3
                    className="font-bold text-lg"
                    style={{ color: theme.colors.text }}
                  >
                    {t("Filters")}
                  </h3>
                </div>

                {/* Filter Content */}
                <div className="p-6 space-y-6">
                  {/* Read Status Filter */}
                  <div className="space-y-3">
                    <label
                      className="block text-sm font-semibold"
                      style={{ color: theme.colors.textSecondary }}
                    >
                      {t("Status")}
                    </label>
                    <select
                      value={
                        filterRead === undefined
                          ? "all"
                          : filterRead
                            ? "read"
                            : "unread"
                      }
                      onChange={(e) => {
                        const value = e.target.value;
                        setFilterRead(
                          value === "all"
                            ? undefined
                            : value === "read"
                              ? true
                              : false,
                        );
                      }}
                      className="w-full px-4 py-3 rounded-xl border-2 font-medium transition-all duration-300 focus:ring-4 focus:ring-opacity-20"
                      style={{
                        background: theme.colors.background,
                        color: theme.colors.text,
                        borderColor: theme.colors.border,
                      }}
                    >
                      <option value="all">{t("All")}</option>
                      <option value="unread">{t("Unread")}</option>
                      <option value="read">{t("Read")}</option>
                    </select>
                  </div>

                  {/* Type Filter (for all notifications tab) */}
                  {activeTab === "all" && (
                    <div className="space-y-3">
                      <label
                        className="block text-sm font-semibold"
                        style={{ color: theme.colors.textSecondary }}
                      >
                        {t("Type")}
                      </label>
                      <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 font-medium transition-all duration-300 focus:ring-4 focus:ring-opacity-20"
                        style={{
                          background: theme.colors.background,
                          color: theme.colors.text,
                          borderColor: theme.colors.border,
                        }}
                      >
                        <option value="">{t("All Types")}</option>
                        <option value="GENERAL">{t("General")}</option>
                        <option value="ORDER_CREATED">
                          {t("Order Created")}
                        </option>
                        <option value="ORDER_CONFIRMED">
                          {t("Order Confirmed")}
                        </option>
                        <option value="ORDER_CANCELLED">
                          {t("Order Cancelled")}
                        </option>
                      </select>
                    </div>
                  )}

                  {/* Filter Actions */}
                  <div
                    className="space-y-3 pt-4 border-t"
                    style={{ borderColor: theme.colors.border }}
                  >
                    <button
                      onClick={handleFilterChange}
                      className="w-full px-6 py-3 rounded-xl font-semibold text-white transition-all duration-300 hover:scale-105 shadow-lg"
                      style={{ background: theme.colors.primary }}
                    >
                      {t("Apply Filters")}
                    </button>
                    <button
                      onClick={clearFilters}
                      className="w-full px-6 py-3 rounded-xl font-semibold border-2 transition-all duration-300 hover:scale-105"
                      style={{
                        background: theme.colors.background,
                        color: theme.colors.text,
                        borderColor: theme.colors.border,
                      }}
                    >
                      {t("Clear Filters")}
                    </button>
                  </div>

                  {/* Stats Card */}
                  <div
                    className="p-4 rounded-xl border-2"
                    style={{
                      background: `${theme.colors.primary}05`,
                      borderColor: `${theme.colors.primary}20`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <Sparkles
                        size={24}
                        style={{ color: theme.colors.primary }}
                      />
                      <div>
                        <p
                          className="text-xs font-medium"
                          style={{ color: theme.colors.textSecondary }}
                        >
                          {t("Total Notifications")}
                        </p>
                        <p
                          className="text-2xl font-bold"
                          style={{ color: theme.colors.text }}
                        >
                          {currentData?.pagination?.total || 0}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Notifications List */}
            <div className="lg:col-span-3">
              {currentLoading && page > 1 ? (
                <DataLoader />
              ) : currentData?.data?.length === 0 ? (
                <div
                  className="rounded-2xl shadow-lg p-12 text-center"
                  style={{
                    background: theme.colors.surface,
                    borderColor: theme.colors.border,
                  }}
                >
                  <div className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                    <BellOff size={48} className="text-gray-400" />
                  </div>
                  <h3
                    className="text-2xl font-bold mb-2"
                    style={{ color: theme.colors.text }}
                  >
                    {t("No notifications")}
                  </h3>
                  <p
                    className="text-lg"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {t("You're all caught up!")}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {currentData?.data?.map((notification) => {
                    const Icon = getNotificationIcon(notification.type);
                    const colorClass = getNotificationColor(notification.type);

                    return (
                      <div
                        key={notification.id}
                        className={`rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${
                          !notification.isRead ? "ring-2 ring-offset-2" : ""
                        }`}
                        style={{
                          background: notification.isRead
                            ? theme.colors.surface
                            : `${theme.colors.primary}08`,
                          ringColor: theme.colors.primary,
                          borderLeft: `6px solid ${theme.colors.primary}`,
                        }}
                      >
                        <div className="p-6">
                          <div className="flex gap-4">
                            {/* Icon */}
                            <div
                              className={`w-14 h-14 rounded-2xl flex items-center justify-center ${colorClass} flex-shrink-0 shadow-lg`}
                            >
                              <Icon size={28} className="text-white" />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-4 mb-2">
                                <h4
                                  className="text-lg font-bold"
                                  style={{ color: theme.colors.text }}
                                >
                                  {notification.title}
                                </h4>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  {!notification.isRead && (
                                    <span className="px-3 py-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-bold rounded-full animate-pulse">
                                      {t("New")}
                                    </span>
                                  )}
                                  <span
                                    className="text-sm font-medium whitespace-nowrap"
                                    style={{ color: theme.colors.textMuted }}
                                  >
                                    {formatDate(notification.createdAt)}
                                  </span>
                                </div>
                              </div>

                              <p
                                className="text-base mb-3 leading-relaxed"
                                style={{ color: theme.colors.textSecondary }}
                              >
                                {notification.message}
                              </p>

                              {/* User info for admin/cashier */}
                              {activeTab === "all" && notification.user && (
                                <div
                                  className="px-4 py-2 rounded-lg mb-3 border"
                                  style={{
                                    background: theme.colors.background,
                                    borderColor: theme.colors.border,
                                  }}
                                >
                                  <p
                                    className="text-sm font-medium"
                                    style={{ color: theme.colors.textMuted }}
                                  >
                                    <span className="font-semibold">
                                      {t("User")}:
                                    </span>{" "}
                                    {notification.user.username} (
                                    {notification.user.email})
                                  </p>
                                </div>
                              )}

                              {/* Order details */}
                              {notification.order && (
                                <div
                                  className="px-4 py-3 rounded-xl border-2 flex items-center gap-3 mb-3"
                                  style={{
                                    background: theme.colors.background,
                                    borderColor: theme.colors.border,
                                  }}
                                >
                                  <ShoppingCart
                                    size={18}
                                    style={{ color: theme.colors.primary }}
                                  />
                                  <span
                                    className="font-semibold text-sm"
                                    style={{ color: theme.colors.text }}
                                  >
                                    {t("Order")}:{" "}
                                    {notification.order.id.slice(0, 8)}...
                                  </span>
                                  <span
                                    className="px-3 py-1 rounded-full text-xs font-bold"
                                    style={{
                                      background:
                                        notification.order.status ===
                                        "CONFIRMED"
                                          ? "#10b98120"
                                          : notification.order.status ===
                                              "CANCELLED"
                                            ? "#ef444420"
                                            : "#f59e0b20",
                                      color:
                                        notification.order.status ===
                                        "CONFIRMED"
                                          ? "#10b981"
                                          : notification.order.status ===
                                              "CANCELLED"
                                            ? "#ef4444"
                                            : "#f59e0b",
                                    }}
                                  >
                                    {t(notification.order.status)}
                                  </span>
                                  <span
                                    className="font-bold text-sm ml-auto"
                                    style={{ color: theme.colors.text }}
                                  >
                                    ${notification.order.totalPrice}
                                  </span>
                                </div>
                              )}

                              {/* Footer */}
                              <div
                                className="flex items-center justify-between gap-4 pt-3 border-t"
                                style={{ borderColor: theme.colors.border }}
                              >
                                <span
                                  className="px-4 py-2 rounded-lg text-sm font-semibold"
                                  style={{
                                    background: `${theme.colors.primary}15`,
                                    color: theme.colors.primary,
                                  }}
                                >
                                  {t(notification.type)}
                                </span>

                                <div className="flex gap-2">
                                  {!notification.isRead && (
                                    <button
                                      onClick={() =>
                                        handleMarkAsRead(notification.id)
                                      }
                                      disabled={markAsReadMutation.isLoading}
                                      className="p-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                                      title={t("Mark as read")}
                                    >
                                      <Check size={18} />
                                    </button>
                                  )}

                                  <button
                                    onClick={() =>
                                      handleDeleteNotification(notification.id)
                                    }
                                    disabled={
                                      deleteNotificationMutation.isLoading
                                    }
                                    className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                                    title={t("Delete")}
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {currentData?.pagination &&
                currentData.pagination.totalPages > 1 && (
                  <div
                    className="mt-8 rounded-2xl shadow-lg p-6 flex items-center justify-between gap-4"
                    style={{
                      background: theme.colors.surface,
                      borderColor: theme.colors.border,
                    }}
                  >
                    <button
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page === 1}
                      className="px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                      style={{
                        background: theme.colors.primary,
                        color: "#fff",
                      }}
                    >
                      <ChevronLeft size={20} />
                      {t("Previous")}
                    </button>

                    <div className="flex items-center gap-2">
                      <span
                        className="font-bold text-lg"
                        style={{ color: theme.colors.text }}
                      >
                        {t("Page")} {page}
                      </span>
                      <span style={{ color: theme.colors.textSecondary }}>
                        {t("of")}
                      </span>
                      <span
                        className="font-bold text-lg"
                        style={{ color: theme.colors.text }}
                      >
                        {currentData.pagination.totalPages}
                      </span>
                    </div>

                    <button
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page >= currentData.pagination.totalPages}
                      className="px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                      style={{
                        background: theme.colors.primary,
                        color: "#fff",
                      }}
                    >
                      {t("Next")}
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </ApiErrorBoundary>
  );
}

export default Notifications;
