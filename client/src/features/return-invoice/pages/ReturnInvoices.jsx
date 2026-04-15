import { Suspense, useState, useMemo, useCallback, useEffect } from "react";
import {
  Search,
  Plus,
  Printer,
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
} from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Table
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";

// Components
import { ApiErrorBoundary } from "../../../components/error/ApiErrorBoundary";
import { ComponentLoader } from "../../../components/loading/ComponentLoader";
import { DataLoader } from "../../../components/loading/DataLoader";
import Create from "../components/Create";
import Update from "../components/Update";

// React-Query && Context
import { useGetReturnInvoices } from "../../../store/returnInvoice/returnInvoice.slice";
import { useGetSuppliers } from "../../../store/supplier/supplier.slice";
import { useTheme } from "../../../context/ThemeContext";
import { useLanguage } from "../../../context/LanguageContext";

// Main Return Invoices Component
function ReturnInvoicesContent() {
  const { theme } = useTheme();
  const { t } = useLanguage();

  // State
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [supplierFilter, setSupplierFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.length >= 2 || search.length === 0) {
        setDebouncedSearch(search);
        setPage(1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Queries
  const { data, isLoading, error } = useGetReturnInvoices(
    page,
    limit,
    debouncedSearch,
    statusFilter,
    supplierFilter,
    startDate,
    endDate,
  );

  // Get suppliers for filter
  const { data: suppliersData } = useGetSuppliers(1, 100, "");

  // Helper function to format status badge
  const getStatusBadge = (status) => {
    const colors = {
      SUCCESS: { bg: theme.colors.successLight, text: theme.colors.success },
      DELETED: { bg: theme.colors.errorLight, text: theme.colors.error },
    };
    return colors[status] || colors.SUCCESS;
  };

  // Print invoice function
  const handlePrintInvoice = (invoice) => {
    const printWindow = window.open("", "_blank");
    const invoiceHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Return Invoice - ${invoice.invoiceNumber}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            padding: 20px;
            max-width: 800px;
            margin: 0 auto;
          }
          .header { 
            text-align: center; 
            margin-bottom: 30px;
            border-bottom: 2px solid #dc3545;
            padding-bottom: 20px;
          }
          .header h1 { 
            margin: 0; 
            color: #dc3545;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
          }
          .header p { margin: 5px 0; color: #666; }
          .return-badge {
            display: inline-block;
            background: #dc3545;
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
          }
          .info-section { 
            display: flex; 
            justify-content: space-between;
            margin-bottom: 30px;
          }
          .info-box {
            flex: 1;
            padding: 15px;
            background: #f5f5f5;
            border-radius: 5px;
            margin: 0 10px;
          }
          .info-box h3 { 
            margin: 0 0 10px 0; 
            color: #333;
            font-size: 14px;
            text-transform: uppercase;
          }
          .info-box p { 
            margin: 5px 0; 
            font-size: 13px;
            color: #666;
          }
          .reason-box {
            background: #fff3cd;
            border: 1px solid #ffc107;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 30px;
          }
          .reason-box h3 {
            margin: 0 0 10px 0;
            color: #856404;
            font-size: 14px;
          }
          .reason-box p {
            margin: 0;
            color: #856404;
            font-size: 13px;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 20px;
          }
          th { 
            background: #dc3545; 
            color: white; 
            padding: 12px;
            text-align: left;
            font-size: 13px;
          }
          td { 
            padding: 10px; 
            border-bottom: 1px solid #ddd;
            font-size: 13px;
          }
          .total-section {
            text-align: right;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #dc3545;
          }
          .total-row {
            display: flex;
            justify-content: flex-end;
            margin: 10px 0;
            font-size: 14px;
          }
          .total-label {
            font-weight: bold;
            margin-right: 20px;
            min-width: 150px;
            text-align: right;
          }
          .total-value {
            min-width: 100px;
            text-align: right;
            color: #dc3545;
          }
          .grand-total {
            font-size: 18px;
            color: #dc3545;
            font-weight: bold;
            padding-top: 10px;
            border-top: 1px solid #ddd;
          }
          .footer {
            margin-top: 50px;
            text-align: center;
            color: #666;
            font-size: 12px;
            border-top: 1px solid #ddd;
            padding-top: 20px;
          }
          .status-badge {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
          }
          .status-success {
            background: #d4edda;
            color: #155724;
          }
          .status-deleted {
            background: #f8d7da;
            color: #721c24;
          }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="1 4 1 10 7 10"></polyline>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
            </svg>
            RETURN INVOICE
          </h1>
          <p>Invoice #: ${invoice.invoiceNumber}</p>
          <p>Barcode: ${invoice.barcode}</p>
          <span class="status-badge status-${invoice.status.toLowerCase()}">
            ${invoice.status}
          </span>
        </div>

        <div class="info-section">
          <div class="info-box">
            <h3>Supplier Information</h3>
            <p><strong>${invoice.supplier?.name || "N/A"}</strong></p>
            ${invoice.supplier?.company ? `<p>${invoice.supplier.company}</p>` : ""}
            ${invoice.supplier?.phone ? `<p>Phone: ${invoice.supplier.phone}</p>` : ""}
            ${invoice.supplier?.email ? `<p>Email: ${invoice.supplier.email}</p>` : ""}
            ${invoice.supplier?.address ? `<p>${invoice.supplier.address}</p>` : ""}
          </div>

          <div class="info-box">
            <h3>Return Details</h3>
            <p><strong>Date:</strong> ${new Date(invoice.createdAt).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${new Date(invoice.createdAt).toLocaleTimeString()}</p>
            <p><strong>Processed By:</strong> ${invoice.user?.username || "Admin"}</p>
          </div>
        </div>

        ${
          invoice.reason
            ? `
          <div class="reason-box">
            <h3>Return Reason</h3>
            <p>${invoice.reason}</p>
          </div>
        `
            : ""
        }

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Quantity Returned</th>
              <th>Unit Cost</th>
              <th>Total Cost</th>
            </tr>
          </thead>
          <tbody>
            ${
              invoice.invoiceItems
                ?.map(
                  (item, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${item.product?.name || "N/A"}</td>
                <td>${item.quantity}</td>
                <td>$${parseFloat(item.unitCost).toFixed(2)}</td>
                <td>$${parseFloat(item.totalCost).toFixed(2)}</td>
              </tr>
            `,
                )
                .join("") || ""
            }
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-row grand-total">
            <span class="total-label">TOTAL RETURN AMOUNT:</span>
            <span class="total-value">$${parseFloat(invoice.totalAmount).toFixed(2)}</span>
          </div>
        </div>

        <div class="footer">
          <p>Return Invoice - Stock Decreased</p>
          <p>Generated on ${new Date().toLocaleString()}</p>
        </div>

        <div class="no-print" style="text-align: center; margin-top: 30px;">
          <button onclick="window.print()" style="
            padding: 10px 30px;
            background: #dc3545;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
          ">Print Invoice</button>
          <button onclick="window.close()" style="
            padding: 10px 30px;
            background: #666;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            margin-left: 10px;
          ">Close</button>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(invoiceHtml);
    printWindow.document.close();
  };

  // Table columns
  const columns = useMemo(
    () => [
      {
        accessorKey: "invoiceNumber",
        header: t("Invoice #") || "Invoice #",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <RotateCcw
              size={16}
              style={{ color: theme.colors.error, flexShrink: 0 }}
            />
            <div>
              <p className="font-semibold" style={{ color: theme.colors.text }}>
                {row.original.invoiceNumber}
              </p>
              <p
                className="text-xs"
                style={{ color: theme.colors.textSecondary }}
              >
                {row.original.barcode}
              </p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "supplier",
        header: t("Supplier") || "Supplier",
        cell: ({ row }) => (
          <div>
            <p className="font-medium" style={{ color: theme.colors.text }}>
              {row.original.supplier?.name || "N/A"}
            </p>
            {row.original.supplier?.company && (
              <p
                className="text-sm"
                style={{ color: theme.colors.textSecondary }}
              >
                {row.original.supplier.company}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: "items",
        header: t("Items") || "Items",
        cell: ({ row }) => (
          <span
            className="font-medium"
            style={{ color: theme.colors.textSecondary }}
          >
            {row.original.invoiceItems?.length || 0} {t("items") || "items"}
          </span>
        ),
      },
      {
        accessorKey: "reason",
        header: t("Reason") || "Reason",
        cell: ({ row }) => (
          <p
            className="text-sm max-w-xs truncate"
            style={{ color: theme.colors.textSecondary }}
            title={row.original.reason}
          >
            {row.original.reason || "N/A"}
          </p>
        ),
      },
      {
        accessorKey: "totalAmount",
        header: t("Total Amount") || "Total Amount",
        cell: ({ row }) => (
          <span
            className="font-bold text-lg"
            style={{ color: theme.colors.error }}
          >
            ${parseFloat(row.original.totalAmount).toFixed(2)}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: t("Status") || "Status",
        cell: ({ row }) => {
          const statusColors = getStatusBadge(row.original.status);
          return (
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: statusColors.bg,
                color: statusColors.text,
              }}
            >
              {row.original.status}
            </span>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: t("Date") || "Date",
        cell: ({ row }) => (
          <div>
            <p style={{ color: theme.colors.text }}>
              {new Date(row.original.createdAt).toLocaleDateString()}
            </p>
            <p
              className="text-xs"
              style={{ color: theme.colors.textSecondary }}
            >
              {new Date(row.original.createdAt).toLocaleTimeString()}
            </p>
          </div>
        ),
      },
      {
        id: "actions",
        header: t("Actions") || "Actions",
        cell: ({ row }) => (
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => handlePrintInvoice(row.original)}
              className="p-2 rounded-lg transition-colors"
              style={{ color: theme.colors.primary }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  theme.colors.primaryLight;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
              title={t("Print") || "Print"}
            >
              <Printer size={18} />
            </button>
            {row.original.status === "SUCCESS" && (
              <button
                onClick={() => handleUpdateClick(row.original)}
                className="p-2 rounded-lg transition-colors"
                style={{ color: theme.colors.error }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    theme.colors.errorLight;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
                title={t("Mark as Deleted") || "Mark as Deleted"}
              >
                <span className="text-xs font-semibold">DELETE</span>
              </button>
            )}
          </div>
        ),
      },
    ],
    [theme, t],
  );

  // Table instance
  const table = useReactTable({
    data: data?.data || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: data?.pagination?.totalPages || 0,
  });

  // Handlers
  const handleUpdateClick = useCallback((invoice) => {
    setSelectedInvoice(invoice);
    setIsUpdateModalOpen(true);
  }, []);

  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setSupplierFilter("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  // Loading state
  if (isLoading) {
    return (
      <DataLoader
        message={t("Loading Return Invoices") || "Loading return invoices..."}
      />
    );
  }

  // Error state
  if (error) {
    throw error;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <RotateCcw size={28} style={{ color: theme.colors.error }} />
          <h1
            className="text-2xl font-bold"
            style={{ color: theme.colors.text }}
          >
            {t("Return Invoices") || "Return Invoices"}
          </h1>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors"
          style={{ backgroundColor: theme.colors.error }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = "0.9";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = "1";
          }}
        >
          <Plus size={20} />
          {t("Create Return") || "Create Return"}
        </button>
      </div>

      {/* Search & Filter Toggle */}
      <div className="mb-6 space-y-4">
        <div className="flex gap-4">
          {/* Search Bar */}
          <div className="flex-1 relative">
            <Search
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2"
              style={{ color: theme.colors.textSecondary }}
            />
            <input
              type="text"
              placeholder={
                t("Search return invoices...") || "Search return invoices..."
              }
              value={search}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2 rounded-lg outline-none transition-colors"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            />
            {search.length > 0 && search.length < 2 && (
              <span
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs"
                style={{ color: theme.colors.textSecondary }}
              >
                {t("Min 2 characters") || "Min 2 characters"}
              </span>
            )}
          </div>

          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
              color: theme.colors.text,
            }}
          >
            <Filter size={18} />
            {showFilters ? t("Hide Filters") : t("Show Filters")}
          </button>
        </div>

        {/* Filters Section */}
        {showFilters && (
          <div
            className="p-4 rounded-lg space-y-4"
            style={{
              backgroundColor: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("Status") || "Status"}
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
                  style={{
                    backgroundColor: theme.colors.background,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                >
                  <option value="">
                    {t("All Statuses") || "All Statuses"}
                  </option>
                  <option value="SUCCESS">{t("Success") || "Success"}</option>
                  <option value="DELETED">{t("Deleted") || "Deleted"}</option>
                </select>
              </div>

              {/* Supplier Filter */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("Supplier") || "Supplier"}
                </label>
                <select
                  value={supplierFilter}
                  onChange={(e) => {
                    setSupplierFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
                  style={{
                    backgroundColor: theme.colors.background,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                >
                  <option value="">
                    {t("All Suppliers") || "All Suppliers"}
                  </option>
                  {suppliersData?.data?.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("Start Date") || "Start Date"}
                </label>
                <DatePicker
                  selected={startDate ? new Date(startDate) : null}
                  onChange={(date) => {
                    setStartDate(date ? date.toISOString() : "");
                    setPage(1);
                  }}
                  dateFormat="MMMM d, yyyy"
                  placeholderText={
                    t("Select start date") || "Select start date"
                  }
                  isClearable
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
                  style={{
                    backgroundColor: theme.colors.background,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                  wrapperClassName="w-full"
                />
              </div>

              {/* End Date */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: theme.colors.text }}
                >
                  {t("End Date") || "End Date"}
                </label>
                <DatePicker
                  selected={endDate ? new Date(endDate) : null}
                  onChange={(date) => {
                    setEndDate(date ? date.toISOString() : "");
                    setPage(1);
                  }}
                  minDate={startDate ? new Date(startDate) : null}
                  dateFormat="MMMM d, yyyy"
                  placeholderText={t("Select end date") || "Select end date"}
                  isClearable
                  className="w-full px-4 py-2 rounded-lg outline-none transition-colors"
                  style={{
                    backgroundColor: theme.colors.background,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.text,
                  }}
                  wrapperClassName="w-full"
                />
              </div>
            </div>

            {/* Clear Filters Button */}
            <div className="flex justify-end">
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 rounded-lg transition-colors"
                style={{
                  backgroundColor: theme.colors.error,
                  color: "white",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = "0.9";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = "1";
                }}
              >
                {t("Clear Filters") || "Clear Filters"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div
        className="rounded-lg overflow-hidden mb-6"
        style={{
          backgroundColor: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  style={{ backgroundColor: theme.colors.background }}
                >
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-6 py-3 text-left text-sm font-semibold"
                      style={{ color: theme.colors.text }}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="text-center py-8"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {t("No return invoices available") ||
                      "No return invoices available"}
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors"
                    style={{ borderTop: `1px solid ${theme.colors.border}` }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        theme.colors.background;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-6 py-4">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {data?.pagination && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p style={{ color: theme.colors.textSecondary }}>
            {t("Showing") || "Showing"} {data.pagination.page} {t("of") || "of"}{" "}
            {data.pagination.totalPages} {t("pages") || "pages"} (
            {data.pagination.total} {t("total") || "total"})
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page === 1}
              className="flex items-center gap-1 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            >
              <ChevronLeft size={18} />
              {t("Previous") || "Previous"}
            </button>
            <button
              onClick={() => setPage((prev) => prev + 1)}
              disabled={page >= data.pagination.totalPages}
              className="flex items-center gap-1 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
              }}
            >
              {t("Next") || "Next"}
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <Create
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
      <Update
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedInvoice(null);
        }}
        invoice={selectedInvoice}
      />

      {/* Custom DatePicker Styles */}
      <style jsx global>{`
        .react-datepicker {
          background-color: ${theme.colors.surface} !important;
          border: 1px solid ${theme.colors.border} !important;
          color: ${theme.colors.text} !important;
        }
        .react-datepicker__header {
          background-color: ${theme.colors.background} !important;
          border-bottom: 1px solid ${theme.colors.border} !important;
        }
        .react-datepicker__current-month,
        .react-datepicker__day-name {
          color: ${theme.colors.text} !important;
        }
        .react-datepicker__day {
          color: ${theme.colors.text} !important;
        }
        .react-datepicker__day:hover {
          background-color: ${theme.colors.primaryLight} !important;
        }
        .react-datepicker__day--selected {
          background-color: ${theme.colors.primary} !important;
          color: white !important;
        }
      `}</style>
    </div>
  );
}

// Main Export with Error Boundary and Suspense
export default function ReturnInvoices() {
  return (
    <ApiErrorBoundary>
      <Suspense fallback={<ComponentLoader />}>
        <ReturnInvoicesContent />
      </Suspense>
    </ApiErrorBoundary>
  );
}
