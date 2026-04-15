import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const CUSTOMERS_QUERY_KEY = "customers";
export const CUSTOMER_DETAIL_QUERY_KEY = "customer-detail";

// *********************************** ((EndPoints)) **************************************** //

// Create Customer (ADMIN & CASHIER)
const createCustomer = async (customerData) => {
  const response = await makeRequest.post("/customers", customerData);
  return response.data;
};

// Get All Customers (ADMIN & CASHIER)
const fetchCustomers = async ({ page = 1, limit = 10, search = "" }) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (search) params.append("search", search);

  const response = await makeRequest.get(`/customers?${params.toString()}`);
  return response.data;
};

// Get Single Customer (ADMIN & CASHIER)
const fetchCustomerById = async (customerId) => {
  const response = await makeRequest.get(`/customers/${customerId}`);
  return response.data;
};

// Update Customer (ADMIN & CASHIER)
const updateCustomer = async ({ customerId, customerData }) => {
  const response = await makeRequest.put(
    `/customers/${customerId}`,
    customerData,
  );
  return response.data;
};

// *********************************** ((React-Query)) **************************************** //

// Create Customer (ADMIN & CASHIER)
export const useCreateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [CUSTOMERS_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to create customer:", error);
    },
  });
};

// Get All Customers (ADMIN & CASHIER)
export const useGetCustomers = (page = 1, limit = 10, search = "") => {
  return useQuery({
    queryKey: [CUSTOMERS_QUERY_KEY, { page, limit, search }],
    queryFn: () => fetchCustomers({ page, limit, search }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch customers:", error);
    },
  });
};

// Get Single Customer (ADMIN & CASHIER)
export const useGetCustomerById = (customerId) => {
  return useQuery({
    queryKey: [CUSTOMER_DETAIL_QUERY_KEY, customerId],
    queryFn: () => fetchCustomerById(customerId),
    enabled: !!customerId,
    onError: (error) => {
      console.error("Failed to fetch customer:", error);
    },
  });
};

// Update Customer (ADMIN & CASHIER)
export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCustomer,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [CUSTOMERS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [CUSTOMER_DETAIL_QUERY_KEY, variables.customerId],
      });
    },
    onError: (error) => {
      console.error("Failed to update customer:", error);
    },
  });
};
