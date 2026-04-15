import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const PRODUCTS_QUERY_KEY = "products";
export const PRODUCT_DETAIL_QUERY_KEY = "product-detail";
export const MY_FAVOURITES_QUERY_KEY = "my-favourites";

// *********************************** ((EndPoints)) **************************************** //

// Get All with pagination, search, and category filter
const fetchProducts = async ({
  page = 1,
  limit = 10,
  search = "",
  categoryId = "",
}) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (search) params.append("search", search);
  if (categoryId) params.append("categoryId", categoryId);

  const response = await makeRequest.get(`/products?${params.toString()}`);
  return response.data;
};

// Get Single Product
const fetchSingleProduct = async (productId) => {
  const response = await makeRequest.get(`/products/${productId}`);
  return response.data;
};

// Get Products by Category
const fetchProductsByCategory = async ({
  categoryId,
  page = 1,
  limit = 10,
  search = "",
}) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (search) params.append("search", search);

  const response = await makeRequest.get(
    `/products/category/${categoryId}?${params.toString()}`,
  );
  return response.data;
};

// Get My Favourites
const fetchMyFavourites = async ({ page = 1, limit = 10 }) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);

  const response = await makeRequest.get(
    `/products/my-favourites?${params.toString()}`,
  );
  return response.data;
};

// Create Product (ADMIN)
const createProduct = async (productData) => {
  const response = await makeRequest.post("/products", productData);
  return response.data;
};

// Bulk Create Products (ADMIN)
const bulkCreateProducts = async (productsData) => {
  const response = await makeRequest.post("/products/bulk", productsData);
  return response.data;
};

// Update Product (ADMIN)
const updateProduct = async ({ productId, productData }) => {
  const response = await makeRequest.put(`/products/${productId}`, productData);
  return response.data;
};

// Delete Product (ADMIN)
const deleteProduct = async (productId) => {
  const response = await makeRequest.delete(`/products/${productId}`);
  return response.data;
};

// Toggle Favourite (Like/Unlike)
const toggleFavourite = async (productId) => {
  const response = await makeRequest.post("/products/toggle-like", {
    productId,
  });
  return response.data;
};

// *********************************** ((React-Query)) **************************************** //

// Get All Products with pagination, search, and filter
export const useGetProducts = (
  page = 1,
  limit = 10,
  search = "",
  categoryId = "",
) => {
  return useQuery({
    queryKey: [PRODUCTS_QUERY_KEY, { page, limit, search, categoryId }],
    queryFn: () => fetchProducts({ page, limit, search, categoryId }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch products:", error);
    },
  });
};

// Get Single Product
export const useGetSingleProduct = (productId) => {
  return useQuery({
    queryKey: [PRODUCT_DETAIL_QUERY_KEY, productId],
    queryFn: () => fetchSingleProduct(productId),
    enabled: !!productId,
    onError: (error) => {
      console.error("Failed to fetch product:", error);
    },
  });
};

// Get Products by Category
export const useGetProductsByCategory = (
  categoryId,
  page = 1,
  limit = 10,
  search = "",
) => {
  return useQuery({
    queryKey: [
      PRODUCTS_QUERY_KEY,
      "category",
      categoryId,
      { page, limit, search },
    ],
    queryFn: () => fetchProductsByCategory({ categoryId, page, limit, search }),
    enabled: !!categoryId,
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch products by category:", error);
    },
  });
};

// Get My Favourites
export const useGetMyFavourites = (page = 1, limit = 10) => {
  return useQuery({
    queryKey: [MY_FAVOURITES_QUERY_KEY, { page, limit }],
    queryFn: () => fetchMyFavourites({ page, limit }),
    keepPreviousData: true,
    onError: (error) => {
      console.error("Failed to fetch favourites:", error);
    },
  });
};

// Create Product (ADMIN)
export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [PRODUCTS_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to create product:", error);
    },
  });
};

// Bulk Create Products (ADMIN)
export const useBulkCreateProducts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bulkCreateProducts,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [PRODUCTS_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to bulk create products:", error);
    },
  });
};

// Update Product (ADMIN)
export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProduct,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [PRODUCTS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [PRODUCT_DETAIL_QUERY_KEY, variables.productId],
      });
    },
    onError: (error) => {
      console.error("Failed to update product:", error);
    },
  });
};

// Delete Product (ADMIN)
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [PRODUCTS_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to delete product:", error);
    },
  });
};

// Toggle Favourite (Like/Unlike)
export const useToggleFavourite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleFavourite,
    onSuccess: () => {
      // Invalidate all product queries to update isLiked status
      queryClient.invalidateQueries({
        queryKey: [PRODUCTS_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [PRODUCT_DETAIL_QUERY_KEY],
      });
      queryClient.invalidateQueries({
        queryKey: [MY_FAVOURITES_QUERY_KEY],
      });
    },
    onError: (error) => {
      console.error("Failed to toggle favourite:", error);
    },
  });
};
