import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const PURCHASE_INVOICES_QUERY_KEY = "purchase-invoices";
export const PURCHASE_INVOICE_DETAIL_QUERY_KEY = "purchase-invoice-detail";

// *********************************** ((EndPoints)) **************************************** //

// Create Purchase Invoice (ADMIN)
const createPurchaseInvoice = async (invoiceData) => {
  const response = await makeRequest.post("/purchase-invoices", invoiceData);
  return response.data;
};

// Get All Purchase Invoices (ADMIN)
const fetchPurchaseInvoices = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  supplierId = "",
  startDate = "",
  endDate = "",
}) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (search) params.append("search", search);
  if (status) params.append("status", status);
  if (supplierId) params.append("supplierId", supplierId);
  if (startDate) params.append("startDate", startDate);
  if (endDate) params.append("endDate", endDate);

  const response = await makeRequest.get(
    `/purchase-invoices?${params.toString()}`,
  );
  return response.data;
};

// Get Single Purchase Invoice (ADMIN)
const fetchPurchaseInvoiceById = async (invoiceId) => {
  const response = await makeRequest.get(`/purchase-invoices/${invoiceId}`);
  return response.data;
};

// Update Purchase Invoice Status to DELETED (ADMIN)
const updatePurchaseInvoice = async ({ invoiceId, status }) => {
  const response = await makeRequest.put(`/purchase-invoices/${invoiceId}`, {
    status,
  });
  return response.data;
};

// *********************************** ((React-Query)) **************************************** //

// Create Purchase Invoice (ADMIN)
export const useCreatePurchaseInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPurchaseInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [PURCHASE_INVOICES_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to create purchase invoice:", error);
    },
  });
};

// Get All Purchase Invoices (ADMIN)
export const useGetPurchaseInvoices = (
  page = 1,
  limit = 10,
  search = "",
  status = "",
  supplierId = "",
  startDate = "",
  endDate = "",
) => {
  return useQuery({
    queryKey: [
      PURCHASE_INVOICES_QUERY_KEY,
      { page, limit, search, status, supplierId, startDate, endDate },
    ],
    queryFn: () =>
      fetchPurchaseInvoices({
        page,
        limit,
        search,
        status,
        supplierId,
        startDate,
        endDate,
      }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch purchase invoices:", error);
    },
  });
};

// Get Single Purchase Invoice (ADMIN)
export const useGetPurchaseInvoiceById = (invoiceId) => {
  return useQuery({
    queryKey: [PURCHASE_INVOICE_DETAIL_QUERY_KEY, invoiceId],
    queryFn: () => fetchPurchaseInvoiceById(invoiceId),
    enabled: !!invoiceId,
    onError: (error) => {
      console.error("Failed to fetch purchase invoice:", error);
    },
  });
};

// Update Purchase Invoice Status to DELETED (ADMIN)
export const useUpdatePurchaseInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePurchaseInvoice,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [PURCHASE_INVOICES_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [PURCHASE_INVOICE_DETAIL_QUERY_KEY, variables.invoiceId],
      });
    },
    onError: (error) => {
      console.error("Failed to update purchase invoice:", error);
    },
  });
};
