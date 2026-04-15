import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const NOTIFICATIONS_QUERY_KEY = "notifications";
export const MY_NOTIFICATIONS_QUERY_KEY = "my-notifications";
export const UNREAD_COUNT_QUERY_KEY = "unread-count";

// *********************************** ((EndPoints)) **************************************** //

// Get My Notifications (Authenticated User)
const fetchMyNotifications = async ({ page = 1, limit = 20, isRead }) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (isRead !== undefined) params.append("isRead", isRead);

  const response = await makeRequest.get(
    `/notifications/my-notifications?${params.toString()}`,
  );
  return response.data;
};

// Get All Notifications (ADMIN + CASHIER)
const fetchAllNotifications = async ({
  page = 1,
  limit = 20,
  type,
  isRead,
}) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (type) params.append("type", type);
  if (isRead !== undefined) params.append("isRead", isRead);

  const response = await makeRequest.get(
    `/notifications/all?${params.toString()}`,
  );
  return response.data;
};

// Get Unread Count
const fetchUnreadCount = async () => {
  const response = await makeRequest.get("/notifications/unread-count");
  return response.data;
};

// Get Notification By ID
const fetchNotificationById = async (notificationId) => {
  const response = await makeRequest.get(`/notifications/${notificationId}`);
  return response.data;
};

// Mark Notification as Read
const markNotificationAsRead = async (notificationId) => {
  const response = await makeRequest.patch(
    `/notifications/${notificationId}/read`,
  );
  return response.data;
};

// Mark All Notifications as Read
const markAllNotificationsAsRead = async () => {
  const response = await makeRequest.patch("/notifications/read-all");
  return response.data;
};

// Delete Notification
const deleteNotification = async (notificationId) => {
  const response = await makeRequest.delete(`/notifications/${notificationId}`);
  return response.data;
};

// Delete All Notifications
const deleteAllNotifications = async () => {
  const response = await makeRequest.delete("/notifications/all-mine");
  return response.data;
};
// *********************************** ((React-Query)) **************************************** //

// Get My Notifications (Authenticated User)
export const useGetMyNotifications = (page = 1, limit = 20, isRead) => {
  return useQuery({
    queryKey: [MY_NOTIFICATIONS_QUERY_KEY, { page, limit, isRead }],
    queryFn: () => fetchMyNotifications({ page, limit, isRead }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch my notifications:", error);
    },
  });
};

// Get All Notifications (ADMIN + CASHIER)
export const useGetAllNotifications = (page = 1, limit = 20, type, isRead) => {
  return useQuery({
    queryKey: [NOTIFICATIONS_QUERY_KEY, { page, limit, type, isRead }],
    queryFn: () => fetchAllNotifications({ page, limit, type, isRead }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch all notifications:", error);
    },
  });
};

// Get Unread Count
export const useGetUnreadCount = () => {
  return useQuery({
    queryKey: [UNREAD_COUNT_QUERY_KEY],
    queryFn: fetchUnreadCount,
    refetchInterval: 30000, // Refetch every 30 seconds
    onError: (error) => {
      console.error("Failed to fetch unread count:", error);
    },
  });
};

// Get Notification By ID
export const useGetNotificationById = (notificationId) => {
  return useQuery({
    queryKey: [NOTIFICATIONS_QUERY_KEY, notificationId],
    queryFn: () => fetchNotificationById(notificationId),
    enabled: !!notificationId,
    onError: (error) => {
      console.error("Failed to fetch notification:", error);
    },
  });
};

// Mark Notification as Read
export const useMarkAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [MY_NOTIFICATIONS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [NOTIFICATIONS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [UNREAD_COUNT_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to mark notification as read:", error);
    },
  });
};

// Mark All Notifications as Read
export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [MY_NOTIFICATIONS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [NOTIFICATIONS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [UNREAD_COUNT_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to mark all notifications as read:", error);
    },
  });
};

// Delete Notification
export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [MY_NOTIFICATIONS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [NOTIFICATIONS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [UNREAD_COUNT_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to delete notification:", error);
    },
  });
};

// Delete All Notifications
export const useDeleteAllNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAllNotifications,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [MY_NOTIFICATIONS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [NOTIFICATIONS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [UNREAD_COUNT_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to delete all notifications:", error);
    },
  });
};
