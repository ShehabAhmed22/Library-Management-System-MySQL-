import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const RETURN_INVOICES_QUERY_KEY = "return-invoices";
export const RETURN_INVOICE_DETAIL_QUERY_KEY = "return-invoice-detail";

// *********************************** ((EndPoints)) **************************************** //

// Create Return Invoice (ADMIN)
const createReturnInvoice = async (invoiceData) => {
  const response = await makeRequest.post("/return-invoices", invoiceData);
  return response.data;
};

// Get All Return Invoices (ADMIN)
const fetchReturnInvoices = async ({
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
    `/return-invoices?${params.toString()}`,
  );
  return response.data;
};

// Get Single Return Invoice (ADMIN)
const fetchReturnInvoiceById = async (invoiceId) => {
  const response = await makeRequest.get(`/return-invoices/${invoiceId}`);
  return response.data;
};

// Update Return Invoice Status to DELETED (ADMIN)
const updateReturnInvoice = async ({ invoiceId, status }) => {
  const response = await makeRequest.put(`/return-invoices/${invoiceId}`, {
    status,
  });
  return response.data;
};

// *********************************** ((React-Query)) **************************************** //

// Create Return Invoice (ADMIN)
export const useCreateReturnInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createReturnInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [RETURN_INVOICES_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to create return invoice:", error);
    },
  });
};

// Get All Return Invoices (ADMIN)
export const useGetReturnInvoices = (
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
      RETURN_INVOICES_QUERY_KEY,
      { page, limit, search, status, supplierId, startDate, endDate },
    ],
    queryFn: () =>
      fetchReturnInvoices({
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
      console.error("Failed to fetch return invoices:", error);
    },
  });
};

// Get Single Return Invoice (ADMIN)
export const useGetReturnInvoiceById = (invoiceId) => {
  return useQuery({
    queryKey: [RETURN_INVOICE_DETAIL_QUERY_KEY, invoiceId],
    queryFn: () => fetchReturnInvoiceById(invoiceId),
    enabled: !!invoiceId,
    onError: (error) => {
      console.error("Failed to fetch return invoice:", error);
    },
  });
};

// Update Return Invoice Status to DELETED (ADMIN)
export const useUpdateReturnInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateReturnInvoice,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [RETURN_INVOICES_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [RETURN_INVOICE_DETAIL_QUERY_KEY, variables.invoiceId],
      });
    },
    onError: (error) => {
      console.error("Failed to update return invoice:", error);
    },
  });
};
