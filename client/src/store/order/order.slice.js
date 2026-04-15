import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const ORDERS_QUERY_KEY = "orders";
export const MY_ORDERS_QUERY_KEY = "my-orders";
export const ORDER_DETAIL_QUERY_KEY = "order-detail";

// ─── API Functions ────────────────────────────────────────────────────────────

// Create Order (RESERVED if no paymentMethodId, PENDING if paymentMethodId provided)
const createOrder = async (orderData) => {
  const response = await makeRequest.post("/orders", orderData);
  return response.data;
};

// Get All Orders (ADMIN & CASHIER)
const fetchAllOrders = async ({ page = 1, limit = 10, status = "" }) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (status) params.append("status", status);
  const response = await makeRequest.get(`/orders?${params.toString()}`);
  return response.data;
};

// Get My Orders (User)
const fetchMyOrders = async ({ page = 1, limit = 10, status = "" }) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (status) params.append("status", status);
  const response = await makeRequest.get(
    `/orders/my-orders?${params.toString()}`,
  );
  return response.data;
};

// Get Single Order by ID
const fetchOrderById = async (orderId) => {
  const response = await makeRequest.get(`/orders/${orderId}`);
  return response.data;
};

// Update Order Status (ADMIN & CASHIER) — CONFIRMED reduces stock
const updateOrderStatus = async ({ orderId, status }) => {
  const response = await makeRequest.put(`/orders/${orderId}/status`, {
    status,
  });
  return response.data;
};

// Cancel Order (User → own orders, ADMIN/CASHIER → any)
const cancelOrder = async (orderId) => {
  const response = await makeRequest.put(`/orders/${orderId}/cancel`);
  return response.data;
};

// Select / Update Payment Method on a RESERVED or PENDING order
// RESERVED + paymentMethodId → status becomes PENDING
const selectPaymentMethod = async ({ orderId, paymentMethodId }) => {
  const response = await makeRequest.put(`/orders/${orderId}/payment-method`, {
    paymentMethodId,
  });
  return response.data;
};

// Upload Payment Proof Image → PENDING becomes PAID
const uploadPaymentProof = async ({ orderId, paymentProofImg }) => {
  const response = await makeRequest.put(`/orders/${orderId}/payment-proof`, {
    paymentProofImg,
  });
  return response.data;
};

// ─── React Query Hooks ────────────────────────────────────────────────────────

// Create Order
export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MY_ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
    },
    onError: (error) => {
      console.error("Failed to create order:", error);
    },
  });
};

// Get All Orders (ADMIN & CASHIER)
export const useGetAllOrders = (page = 1, limit = 10, status = "") => {
  return useQuery({
    queryKey: [ORDERS_QUERY_KEY, { page, limit, status }],
    queryFn: () => fetchAllOrders({ page, limit, status }),
    keepPreviousData: true,
  });
};

// Get My Orders (User)
export const useGetMyOrders = (page = 1, limit = 10, status = "") => {
  return useQuery({
    queryKey: [MY_ORDERS_QUERY_KEY, { page, limit, status }],
    queryFn: () => fetchMyOrders({ page, limit, status }),
    keepPreviousData: true,
  });
};

// Get Order by ID
export const useGetOrderById = (orderId) => {
  return useQuery({
    queryKey: [ORDER_DETAIL_QUERY_KEY, orderId],
    queryFn: () => fetchOrderById(orderId),
    enabled: !!orderId,
  });
};

// Update Order Status (ADMIN & CASHIER)
export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateOrderStatus,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MY_ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [ORDER_DETAIL_QUERY_KEY, variables.orderId],
      });
    },
  });
};

// Cancel Order
export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MY_ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_DETAIL_QUERY_KEY] });
    },
  });
};

// Select Payment Method (RESERVED → PENDING)
export const useSelectPaymentMethod = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: selectPaymentMethod,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [MY_ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [ORDER_DETAIL_QUERY_KEY, variables.orderId],
      });
    },
  });
};

// Upload Payment Proof (PENDING → PAID)
export const useUploadPaymentProof = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadPaymentProof,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [MY_ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [ORDER_DETAIL_QUERY_KEY, variables.orderId],
      });
    },
  });
};
