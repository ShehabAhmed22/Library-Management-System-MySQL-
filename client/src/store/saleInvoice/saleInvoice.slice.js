import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const SALE_INVOICES_QUERY_KEY = "sale-invoices";
export const SALE_INVOICE_DETAIL_QUERY_KEY = "sale-invoice-detail";

// *********************************** ((EndPoints)) **************************************** //

// Create Sale Invoice (ADMIN & CASHIER)
const createSaleInvoice = async (invoiceData) => {
  const response = await makeRequest.post("/sale-invoices", invoiceData);
  return response.data;
};

// Get All Sale Invoices (ADMIN & CASHIER)
const fetchSaleInvoices = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  startDate = "",
  endDate = "",
}) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (search) params.append("search", search);
  if (status) params.append("status", status);
  if (startDate) params.append("startDate", startDate);
  if (endDate) params.append("endDate", endDate);

  const response = await makeRequest.get(`/sale-invoices?${params.toString()}`);
  return response.data;
};

// Get Single Sale Invoice (ADMIN & CASHIER)
const fetchSaleInvoiceById = async (invoiceId) => {
  const response = await makeRequest.get(`/sale-invoices/${invoiceId}`);
  return response.data;
};

// Update Sale Invoice Status to DELETED (ADMIN & CASHIER)
const updateSaleInvoice = async ({ invoiceId, status }) => {
  const response = await makeRequest.put(`/sale-invoices/${invoiceId}`, {
    status,
  });
  return response.data;
};

// *********************************** ((React-Query)) **************************************** //

// Create Sale Invoice (ADMIN & CASHIER)
export const useCreateSaleInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSaleInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [SALE_INVOICES_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to create sale invoice:", error);
    },
  });
};

// Get All Sale Invoices (ADMIN & CASHIER)
export const useGetSaleInvoices = (
  page = 1,
  limit = 10,
  search = "",
  status = "",
  startDate = "",
  endDate = "",
) => {
  return useQuery({
    queryKey: [
      SALE_INVOICES_QUERY_KEY,
      { page, limit, search, status, startDate, endDate },
    ],
    queryFn: () =>
      fetchSaleInvoices({ page, limit, search, status, startDate, endDate }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch sale invoices:", error);
    },
  });
};

// Get Single Sale Invoice (ADMIN & CASHIER)
export const useGetSaleInvoiceById = (invoiceId) => {
  return useQuery({
    queryKey: [SALE_INVOICE_DETAIL_QUERY_KEY, invoiceId],
    queryFn: () => fetchSaleInvoiceById(invoiceId),
    enabled: !!invoiceId,
    onError: (error) => {
      console.error("Failed to fetch sale invoice:", error);
    },
  });
};

// Update Sale Invoice Status to DELETED (ADMIN & CASHIER)
export const useUpdateSaleInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSaleInvoice,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [SALE_INVOICES_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [SALE_INVOICE_DETAIL_QUERY_KEY, variables.invoiceId],
      });
    },
    onError: (error) => {
      console.error("Failed to update sale invoice:", error);
    },
  });
};
