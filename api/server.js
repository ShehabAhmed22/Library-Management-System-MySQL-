const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");

dotenv.config();

const prisma = require("./config/db");

// Routes
const authRoute = require("./routes/auth.route");
const categoryRoute = require("./routes/category.route");
const productRoute = require("./routes/product.route");
const discountRoute = require("./routes/discount.route");
const customerRoute = require("./routes/customer.route");
const paymentMethodRoute = require("./routes/payment-method.route");
const orderRoute = require("./routes/order.route");
const saleInvoiceRoute = require("./routes/sale-invoice.route");
const supplierRoute = require("./routes/supplier.route");
const purcahseInvoiceRoute = require("./routes/purchase-Invoice.route");
const returnInvoiceRoute = require("./routes/return-invoice.route");
const reportRoute = require("./routes/report.route");
const notificationRoute = require("./routes/notification.route");
const cronRoute = require("./routes/cron.route"); // ✅ NEW

const app = express();
const PORT = process.env.PORT || 8080;

app.set("trust proxy", true);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(helmet());

const corsOptions = {
  origin: [
    "https://topalrayan.com",
    "http://localhost:5174",
    "http://localhost:5173",
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
  exposedHeaders: ["Set-Cookie"],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));

// Health Check
app.get("/", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ message: "Server and database connected successfully!" });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Database connection failed", details: error.message });
  }
});
console.log(process.env.DATABASE_URL);

// API Routes
app.use("/api/auth", authRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/products", productRoute);
app.use("/api/discounts", discountRoute);
app.use("/api/customers", customerRoute);
app.use("/api/payment-methods", paymentMethodRoute);
app.use("/api/orders", orderRoute);
app.use("/api/sale-invoices", saleInvoiceRoute);
app.use("/api/suppliers", supplierRoute);
app.use("/api/purchase-invoices", purcahseInvoiceRoute);
app.use("/api/return-invoices", returnInvoiceRoute);
app.use("/api/reports", reportRoute);
app.use("/api/notifications", notificationRoute);
app.use("/api/cron", cronRoute); // ✅ NEW

app.listen(PORT, () => {
  console.log(`🚀 Server Running on PORT ${PORT}`);
});

module.exports = app;
