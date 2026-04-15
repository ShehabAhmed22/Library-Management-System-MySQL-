import { useState, useEffect } from "react";
import { Search, Loader2, UserPlus } from "lucide-react";

// Components
import Modal from "../../../components/global/Modal";

// React-Query && Context
import { useGetCustomers } from "../../../store/customer/customer.slice";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "react-hot-toast";

export default function CustomerModal({ isOpen, onClose, onSelectCustomer }) {
  const { t } = useLanguage();
  const [customerSearch, setCustomerSearch] = useState("");
  const [debouncedCustomerSearch, setDebouncedCustomerSearch] = useState("");
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    phone: "",
    age: "",
  });

  // Debounce customer search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (customerSearch.length >= 2 || customerSearch.length === 0) {
        setDebouncedCustomerSearch(customerSearch);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [customerSearch]);

  // Fetch customers
  const { data: customersData, isLoading: customersLoading } = useGetCustomers(
    1,
    10,
    debouncedCustomerSearch,
  );

  const handleSelectCustomer = (customer) => {
    onSelectCustomer(customer);
    setCustomerSearch("");
    setShowNewCustomerForm(false);
  };

  const handleCreateCustomer = () => {
    if (!newCustomer.name && !newCustomer.phone) {
      toast.error(
        t("Please enter name or phone") || "Please enter name or phone",
      );
      return;
    }

    // Create customer object with isNew flag
    // Backend will create the customer and assign a proper UUID
    const customer = {
      isNew: true, // Flag to identify this as a new customer
      name: newCustomer.name,
      phone: newCustomer.phone,
      age: JSON.stringify(newCustomer.age),
    };

    onSelectCustomer(customer);
    setNewCustomer({ name: "", phone: "", age: "" });
    setShowNewCustomerForm(false);
    toast.success(t("Customer will be created") || "Customer will be created");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("Select Customer") || "Select Customer"}
      size="md"
    >
      <div className="space-y-4">
        {/* Search Bar */}
        {!showNewCustomerForm && (
          <>
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: "#9ca3af" }}
              />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder={
                  t("Search by name or phone...") ||
                  "Search by name or phone..."
                }
                className="w-full pl-10 pr-4 py-3 border rounded-lg outline-none focus:border-blue-500 transition-colors"
                style={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e5e7eb",
                  color: "#111827",
                }}
                autoFocus
              />
            </div>

            {/* New Customer Button */}
            <button
              onClick={() => setShowNewCustomerForm(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: "#2563eb",
                color: "#ffffff",
              }}
            >
              <UserPlus size={18} />
              {t("Create New Customer") || "Create New Customer"}
            </button>

            {/* Customer List */}
            <div className="max-h-80 overflow-y-auto space-y-2">
              {customersLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2
                    size={32}
                    className="animate-spin"
                    style={{ color: "#2563eb" }}
                  />
                </div>
              ) : customersData?.data && customersData.data.length > 0 ? (
                customersData.data.map((customer) => (
                  <button
                    key={customer.id}
                    onClick={() => handleSelectCustomer(customer)}
                    className="w-full text-left p-4 border rounded-lg transition-all hover:border-blue-500 hover:shadow-md"
                    style={{
                      backgroundColor: "#ffffff",
                      borderColor: "#e5e7eb",
                    }}
                  >
                    <p
                      className="font-semibold mb-1"
                      style={{ color: "#111827" }}
                    >
                      {customer.name || t("Customer") || "Customer"}
                    </p>
                    {customer.phone && (
                      <p className="text-sm" style={{ color: "#6b7280" }}>
                        📞 {customer.phone}
                      </p>
                    )}
                    {customer.age && (
                      <p className="text-sm" style={{ color: "#6b7280" }}>
                        🎂 {customer.age} {t("years") || "years"}
                      </p>
                    )}
                  </button>
                ))
              ) : (
                <p className="text-center py-8" style={{ color: "#9ca3af" }}>
                  {debouncedCustomerSearch.length >= 2
                    ? t("No customers found") || "No customers found"
                    : t("Type to search customers") ||
                      "Type to search customers"}
                </p>
              )}
            </div>
          </>
        )}

        {/* New Customer Form */}
        {showNewCustomerForm && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold" style={{ color: "#111827" }}>
              {t("New Customer Information") || "New Customer Information"}
            </h3>

            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: "#374151" }}
              >
                {t("Name") || "Name"}
              </label>
              <input
                type="text"
                value={newCustomer.name}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, name: e.target.value })
                }
                placeholder={t("Enter customer name") || "Enter customer name"}
                className="w-full px-4 py-3 border rounded-lg outline-none focus:border-blue-500 transition-colors"
                style={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e5e7eb",
                  color: "#111827",
                }}
              />
            </div>

            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: "#374151" }}
              >
                {t("Phone") || "Phone"}
              </label>
              <input
                type="tel"
                value={newCustomer.phone}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, phone: e.target.value })
                }
                placeholder={t("Enter phone number") || "Enter phone number"}
                className="w-full px-4 py-3 border rounded-lg outline-none focus:border-blue-500 transition-colors"
                style={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e5e7eb",
                  color: "#111827",
                }}
              />
            </div>

            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: "#374151" }}
              >
                {t("Age") || "Age"} ({t("optional") || "optional"})
              </label>
              <input
                type="number"
                value={newCustomer.age}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, age: e.target.value })
                }
                placeholder={t("Enter age") || "Enter age"}
                min="1"
                max="150"
                className="w-full px-4 py-3 border rounded-lg outline-none focus:border-blue-500 transition-colors"
                style={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e5e7eb",
                  color: "#111827",
                }}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowNewCustomerForm(false)}
                className="flex-1 px-4 py-3 rounded-lg font-medium border transition-colors hover:bg-gray-50"
                style={{
                  borderColor: "#e5e7eb",
                  color: "#6b7280",
                }}
              >
                {t("Cancel") || "Cancel"}
              </button>
              <button
                onClick={handleCreateCustomer}
                className="flex-1 px-4 py-3 rounded-lg font-medium text-white transition-colors hover:opacity-90"
                style={{
                  backgroundColor: "#2563eb",
                }}
              >
                {t("Create & Select") || "Create & Select"}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
