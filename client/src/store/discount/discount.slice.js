import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const DISCOUNTS_QUERY_KEY = "discounts";
export const DISCOUNT_DETAIL_QUERY_KEY = "discount-detail";
export const ACTIVE_DISCOUNTS_QUERY_KEY = "active-discounts";
export const PRODUCT_DISCOUNT_QUERY_KEY = "product-discount";

// *********************************** ((EndPoints)) **************************************** //

// Get All Discounts (ADMIN) with filters
const fetchDiscounts = async ({
  page = 1,
  limit = 10,
  status = "",
  type = "",
}) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (status) params.append("status", status);
  if (type) params.append("type", type);

  const response = await makeRequest.get(`/discounts?${params.toString()}`);
  return response.data;
};

// Get Single Discount (ADMIN)
const fetchSingleDiscount = async (discountId) => {
  const response = await makeRequest.get(`/discounts/${discountId}`);
  return response.data;
};

// Get Discount by Product ID (Public)
const fetchDiscountByProductId = async (productId) => {
  const response = await makeRequest.get(`/discounts/product/${productId}`);
  return response.data;
};

// Get Active Discounts (Public)
const fetchActiveDiscounts = async ({ page = 1, limit = 10 }) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);

  const response = await makeRequest.get(
    `/discounts/active?${params.toString()}`,
  );
  return response.data;
};

// Create Discount (ADMIN)
const createDiscount = async (discountData) => {
  const response = await makeRequest.post("/discounts", discountData);
  return response.data;
};

// Update Discount (ADMIN)
const updateDiscount = async ({ discountId, discountData }) => {
  const response = await makeRequest.put(
    `/discounts/${discountId}`,
    discountData,
  );
  return response.data;
};

// Delete Discount (ADMIN)
const deleteDiscount = async (discountId) => {
  const response = await makeRequest.delete(`/discounts/${discountId}`);
  return response.data;
};

// Update Expired Discounts (ADMIN - Cron Job)
const updateExpiredDiscounts = async () => {
  const response = await makeRequest.post("/discounts/update-statuses");
  return response.data;
};

// *********************************** ((React-Query)) **************************************** //

// Get All Discounts (ADMIN)
export const useGetDiscounts = (
  page = 1,
  limit = 10,
  status = "",
  type = "",
) => {
  return useQuery({
    queryKey: [DISCOUNTS_QUERY_KEY, { page, limit, status, type }],
    queryFn: () => fetchDiscounts({ page, limit, status, type }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch discounts:", error);
    },
  });
};

// Get Single Discount (ADMIN)
export const useGetSingleDiscount = (discountId) => {
  return useQuery({
    queryKey: [DISCOUNT_DETAIL_QUERY_KEY, discountId],
    queryFn: () => fetchSingleDiscount(discountId),
    enabled: !!discountId,
    onError: (error) => {
      console.error("Failed to fetch discount:", error);
    },
  });
};

// Get Discount by Product ID (Public)
export const useGetDiscountByProductId = (productId) => {
  return useQuery({
    queryKey: [PRODUCT_DISCOUNT_QUERY_KEY, productId],
    queryFn: () => fetchDiscountByProductId(productId),
    enabled: !!productId,
    retry: false, // Don't retry if product has no discount
    onError: (error) => {
      console.error("Failed to fetch product discount:", error);
    },
  });
};

// Get Active Discounts (Public)
export const useGetActiveDiscounts = (page = 1, limit = 10) => {
  return useQuery({
    queryKey: [ACTIVE_DISCOUNTS_QUERY_KEY, { page, limit }],
    queryFn: () => fetchActiveDiscounts({ page, limit }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch active discounts:", error);
    },
  });
};

// Create Discount (ADMIN)
export const useCreateDiscount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDiscount,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [DISCOUNTS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [ACTIVE_DISCOUNTS_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to create discount:", error);
    },
  });
};

// Update Discount (ADMIN)
export const useUpdateDiscount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateDiscount,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [DISCOUNTS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [DISCOUNT_DETAIL_QUERY_KEY, variables.discountId],
      });
      queryClient.invalidateQueries({
        queryKey: [ACTIVE_DISCOUNTS_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to update discount:", error);
    },
  });
};

// Delete Discount (ADMIN)
export const useDeleteDiscount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteDiscount,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [DISCOUNTS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [ACTIVE_DISCOUNTS_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to delete discount:", error);
    },
  });
};

// Update Expired Discounts (ADMIN - Cron Job)
export const useUpdateExpiredDiscounts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateExpiredDiscounts,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [DISCOUNTS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [ACTIVE_DISCOUNTS_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to update expired discounts:", error);
    },
  });
};
