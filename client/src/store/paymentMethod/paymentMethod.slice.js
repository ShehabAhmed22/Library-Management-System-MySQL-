import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const PAYMENT_METHODS_QUERY_KEY = "payment-methods";

// ─── API Functions ────────────────────────────────────────────────────────────

// GET /payment-methods — active only (user / checkout)
const fetchPaymentMethods = async () => {
  const response = await makeRequest.get("/payment-methods");
  return response.data;
};

// GET /payment-methods/all — all including inactive (admin panel)
// ⚠️ matches route: GET /payment-methods/all (NOT /admin/all)
const fetchAllPaymentMethods = async () => {
  const response = await makeRequest.get("/payment-methods/all");
  return response.data;
};

// GET /payment-methods/:id
const fetchPaymentMethodById = async (id) => {
  const response = await makeRequest.get(`/payment-methods/${id}`);
  return response.data;
};

// POST /payment-methods
// Body: { name, type, accountNumber?, description?, isActive? }
const createPaymentMethod = async (data) => {
  const response = await makeRequest.post("/payment-methods", data);
  return response.data;
};

// PUT /payment-methods/:id
// Body: { name?, type?, accountNumber?, description?, isActive? }
const updatePaymentMethod = async ({ id, ...data }) => {
  const response = await makeRequest.put(`/payment-methods/${id}`, data);
  return response.data;
};

// DELETE /payment-methods/:id
const deletePaymentMethod = async (id) => {
  const response = await makeRequest.delete(`/payment-methods/${id}`);
  return response.data;
};

// PATCH /payment-methods/:id/toggle
const togglePaymentMethod = async (id) => {
  const response = await makeRequest.patch(`/payment-methods/${id}/toggle`);
  return response.data;
};

// ─── React Query Hooks ────────────────────────────────────────────────────────

// Get active payment methods (users — checkout / cart)
export const useGetPaymentMethods = () => {
  return useQuery({
    queryKey: [PAYMENT_METHODS_QUERY_KEY, "active"],
    queryFn: fetchPaymentMethods,
    staleTime: 5 * 60 * 1000, // 5 min cache — payment methods rarely change
  });
};

// Get ALL payment methods (admin panel — includes inactive)
export const useGetAllPaymentMethods = () => {
  return useQuery({
    queryKey: [PAYMENT_METHODS_QUERY_KEY, "all"],
    queryFn: fetchAllPaymentMethods,
  });
};

// Get single payment method by ID (admin detail / edit form)
export const useGetPaymentMethodById = (id) => {
  return useQuery({
    queryKey: [PAYMENT_METHODS_QUERY_KEY, id],
    queryFn: () => fetchPaymentMethodById(id),
    enabled: !!id,
  });
};

// Create new payment method (ADMIN / CASHIER)
export const useCreatePaymentMethod = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPaymentMethod,
    onSuccess: () => {
      // Invalidate both active list and admin list
      queryClient.invalidateQueries({ queryKey: [PAYMENT_METHODS_QUERY_KEY] });
    },
  });
};

// Update payment method (ADMIN / CASHIER)
export const useUpdatePaymentMethod = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePaymentMethod,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [PAYMENT_METHODS_QUERY_KEY] });
      // Also invalidate the specific item cache
      queryClient.invalidateQueries({
        queryKey: [PAYMENT_METHODS_QUERY_KEY, variables.id],
      });
    },
  });
};

// Delete payment method (ADMIN only)
export const useDeletePaymentMethod = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePaymentMethod,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PAYMENT_METHODS_QUERY_KEY] });
    },
  });
};

// Toggle active / inactive (ADMIN / CASHIER)
export const useTogglePaymentMethod = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: togglePaymentMethod,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [PAYMENT_METHODS_QUERY_KEY] });
    },
  });
};
