import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const CATEGORIES_QUERY_KEY = "categories";

// *********************************** ((EndPoints)) **************************************** //

// Get All with pagination and search
const fetchCategories = async ({ page = 1, limit = 10, search = "" }) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (search) params.append("search", search);

  const response = await makeRequest.get(`/categories?${params.toString()}`);
  return response.data;
};

// Get Single
const fetchSingleCategory = async (categoryId) => {
  const response = await makeRequest.get(`/categories/${categoryId}`);
  return response.data;
};

// Create (ADMIN)
const createCategory = async (categoryData) => {
  const response = await makeRequest.post("/categories", categoryData);
  return response.data;
};

// Update (ADMIN)
const updateCategory = async ({ categoryId, categoryData }) => {
  const response = await makeRequest.put(
    `/categories/${categoryId}`,
    categoryData,
  );
  return response.data;
};

// Delete (ADMIN)
const deleteCategory = async (categoryId) => {
  const response = await makeRequest.delete(`/categories/${categoryId}`);
  return response.data;
};

// *********************************** ((React-Query)) **************************************** //

// Get All with pagination and search
export const useGetCategories = (page = 1, limit = 10, search = "") => {
  return useQuery({
    queryKey: [CATEGORIES_QUERY_KEY, { page, limit, search }],
    queryFn: () => fetchCategories({ page, limit, search }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch categories:", error);
    },
  });
};

// Get Single
export const useGetSingleCategory = (categoryId) => {
  return useQuery({
    queryKey: [CATEGORIES_QUERY_KEY, categoryId],
    queryFn: () => fetchSingleCategory(categoryId),
    enabled: !!categoryId,
    onError: (error) => {
      console.error("Failed to fetch category:", error);
    },
  });
};

// Create (ADMIN)
export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [CATEGORIES_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to create category:", error);
    },
  });
};

// Update (ADMIN)
export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCategory,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [CATEGORIES_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [CATEGORIES_QUERY_KEY, variables.categoryId],
      });
    },
    onError: (error) => {
      console.error("Failed to update category:", error);
    },
  });
};

// Delete (ADMIN)
export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [CATEGORIES_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to delete category:", error);
    },
  });
};
