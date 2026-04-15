import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../requestMethod";

// Query Keys
export const REPORTS_QUERY_KEY = "reports";

// *********************************** ((EndPoints)) **************************************** //

// Get Statistics Overview
const fetchStatisticsOverview = async () => {
  const response = await makeRequest.get("/reports/statistics");
  return response.data;
};

// Get Daily Report
const fetchDailyReport = async (date) => {
  const params = new URLSearchParams();
  if (date) params.append("date", date);

  const response = await makeRequest.get(`/reports/daily?${params.toString()}`);
  return response.data;
};

// Get Monthly Report
const fetchMonthlyReport = async ({ year, month }) => {
  const params = new URLSearchParams();
  if (year) params.append("year", year);
  if (month) params.append("month", month);

  const response = await makeRequest.get(
    `/reports/monthly?${params.toString()}`,
  );
  return response.data;
};

// Get Yearly Report
const fetchYearlyReport = async (year) => {
  const params = new URLSearchParams();
  if (year) params.append("year", year);

  const response = await makeRequest.get(
    `/reports/yearly?${params.toString()}`,
  );
  return response.data;
};

// Get Custom Range Report
const fetchCustomRangeReport = async ({ startDate, endDate }) => {
  const params = new URLSearchParams();
  params.append("startDate", startDate);
  params.append("endDate", endDate);

  const response = await makeRequest.get(
    `/reports/custom?${params.toString()}`,
  );
  return response.data;
};

// Get Top Selling Products
const fetchTopSellingProducts = async ({ startDate, endDate, limit = 10 }) => {
  const params = new URLSearchParams();
  if (startDate) params.append("startDate", startDate);
  if (endDate) params.append("endDate", endDate);
  params.append("limit", limit);

  const response = await makeRequest.get(
    `/reports/top-selling?${params.toString()}`,
  );
  return response.data;
};

// Get Low Stock Products
const fetchLowStockProducts = async (threshold = 10) => {
  const params = new URLSearchParams();
  params.append("threshold", threshold);

  const response = await makeRequest.get(
    `/reports/low-stock?${params.toString()}`,
  );
  return response.data;
};

// *********************************** ((React-Query)) **************************************** //

// Get Statistics Overview
export const useGetStatisticsOverview = () => {
  return useQuery({
    queryKey: [REPORTS_QUERY_KEY, "statistics"],
    queryFn: fetchStatisticsOverview,
    staleTime: 5 * 60 * 1000, // 5 minutes
    onError: (error) => {
      console.error("Failed to fetch statistics overview:", error);
    },
  });
};

// Get Daily Report
export const useGetDailyReport = (date) => {
  return useQuery({
    queryKey: [REPORTS_QUERY_KEY, "daily", date],
    queryFn: () => fetchDailyReport(date),
    staleTime: 2 * 60 * 1000, // 2 minutes
    onError: (error) => {
      console.error("Failed to fetch daily report:", error);
    },
  });
};

// Get Monthly Report
export const useGetMonthlyReport = (year, month) => {
  return useQuery({
    queryKey: [REPORTS_QUERY_KEY, "monthly", { year, month }],
    queryFn: () => fetchMonthlyReport({ year, month }),
    enabled: !!year && !!month,
    staleTime: 5 * 60 * 1000, // 5 minutes
    onError: (error) => {
      console.error("Failed to fetch monthly report:", error);
    },
  });
};

// Get Yearly Report
export const useGetYearlyReport = (year) => {
  return useQuery({
    queryKey: [REPORTS_QUERY_KEY, "yearly", year],
    queryFn: () => fetchYearlyReport(year),
    enabled: !!year,
    staleTime: 10 * 60 * 1000, // 10 minutes
    onError: (error) => {
      console.error("Failed to fetch yearly report:", error);
    },
  });
};

// Get Custom Range Report
export const useGetCustomRangeReport = (startDate, endDate) => {
  return useQuery({
    queryKey: [REPORTS_QUERY_KEY, "custom", { startDate, endDate }],
    queryFn: () => fetchCustomRangeReport({ startDate, endDate }),
    enabled: !!startDate && !!endDate,
    staleTime: 2 * 60 * 1000, // 2 minutes
    onError: (error) => {
      console.error("Failed to fetch custom range report:", error);
    },
  });
};

// Get Top Selling Products
export const useGetTopSellingProducts = (startDate, endDate, limit = 10) => {
  return useQuery({
    queryKey: [REPORTS_QUERY_KEY, "top-selling", { startDate, endDate, limit }],
    queryFn: () => fetchTopSellingProducts({ startDate, endDate, limit }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    onError: (error) => {
      console.error("Failed to fetch top selling products:", error);
    },
  });
};

// Get Low Stock Products
export const useGetLowStockProducts = (threshold = 10) => {
  return useQuery({
    queryKey: [REPORTS_QUERY_KEY, "low-stock", threshold],
    queryFn: () => fetchLowStockProducts(threshold),
    staleTime: 2 * 60 * 1000, // 2 minutes
    onError: (error) => {
      console.error("Failed to fetch low stock products:", error);
    },
  });
};
