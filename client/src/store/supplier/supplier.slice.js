import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const SUPPLIERS_QUERY_KEY = "suppliers";
export const SUPPLIER_DETAIL_QUERY_KEY = "supplier-detail";

// *********************************** ((EndPoints)) **************************************** //

// Create Supplier (ADMIN)
const createSupplier = async (supplierData) => {
  const response = await makeRequest.post("/suppliers", supplierData);
  return response.data;
};

// Get All Suppliers (ADMIN & CASHIER)
const fetchSuppliers = async ({ page = 1, limit = 10, search = "" }) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (search) params.append("search", search);

  const response = await makeRequest.get(`/suppliers?${params.toString()}`);
  return response.data;
};

// Get Single Supplier (ADMIN & CASHIER)
const fetchSupplierById = async (supplierId) => {
  const response = await makeRequest.get(`/suppliers/${supplierId}`);
  return response.data;
};

// Update Supplier (ADMIN)
const updateSupplier = async ({ supplierId, supplierData }) => {
  const response = await makeRequest.put(
    `/suppliers/${supplierId}`,
    supplierData,
  );
  return response.data;
};

// *********************************** ((React-Query)) **************************************** //

// Create Supplier (ADMIN)
export const useCreateSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSupplier,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [SUPPLIERS_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to create supplier:", error);
    },
  });
};

// Get All Suppliers (ADMIN & CASHIER)
export const useGetSuppliers = (page = 1, limit = 10, search = "") => {
  return useQuery({
    queryKey: [SUPPLIERS_QUERY_KEY, { page, limit, search }],
    queryFn: () => fetchSuppliers({ page, limit, search }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch suppliers:", error);
    },
  });
};

// Get Single Supplier (ADMIN & CASHIER)
export const useGetSupplierById = (supplierId) => {
  return useQuery({
    queryKey: [SUPPLIER_DETAIL_QUERY_KEY, supplierId],
    queryFn: () => fetchSupplierById(supplierId),
    enabled: !!supplierId,
    onError: (error) => {
      console.error("Failed to fetch supplier:", error);
    },
  });
};

// Update Supplier (ADMIN)
export const useUpdateSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSupplier,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [SUPPLIERS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [SUPPLIER_DETAIL_QUERY_KEY, variables.supplierId],
      });
    },
    onError: (error) => {
      console.error("Failed to update supplier:", error);
    },
  });
};
