# 📚 Library Management System

[![Backend](https://img.shields.io/badge/Backend-Bun%20%2B%20Express-green)](https://bun.sh/)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-blue)](https://react.dev/)
[![Database](https://img.shields.io/badge/Database-MySQL%20%2B%20Prisma-orange)](https://www.mysql.com/)
[![Auth](https://img.shields.io/badge/Auth-JWT-black)]()
[![License](https://img.shields.io/badge/License-ISC-yellow)](LICENSE)

A **modern Library Management System** built with **Bun + Express (backend)** and **React + Vite (frontend)** ⚡📚

_Built with ❤️ by [Shehab Ahmed]_

---

## ✨ Features Overview

### 🔐 Authentication & Roles
- 🔑 Secure authentication using **JWT**
- 👥 Role-based access control (RBAC)
- 🧑‍💼 Roles:
  - Admin
  - Cashier
  - User

---

### 📚 Product  
- ➕ products
- ✏️ Update product details
- ❌ Delete products
- 📦 Bulk create products
- 🔎 Search & filter products
- ❤️ Favourite products system

---

### 🗂️ Categories
- ➕ Create categories
- ✏️ Update categories
- ❌ Delete categories
- 📄 View all categories

---

### 💸 Discount System
- 🎯 Percentage discounts
- 💵 Fixed amount discounts
- 📅 Start / End date support
- 🔄 Auto expire discounts

---

### 🛒 Orders Management
- ➕ Create orders
- 💳 Select payment method
- 📤 Upload payment proof
- ❌ Cancel order
- ✅ Confirm orders
- ⏳ Reserved order timeout system

#### Order Status:
- RESERVED
- PENDING
- PAID
- CONFIRMED
- CANCELLED
- FINISHED

---

### 💳 Payment Methods
- Vodafone Cash
- Orange Cash
- Etisalat Cash
- InstaPay
- Other

Features:
- Activate / deactivate methods
- Admin & cashier control

---

### 🧾 Invoices System

#### 💰 Sale Invoices
- Create sales invoices
- Reduce stock automatically
- Restore stock if deleted

#### 📥 Purchase Invoices
- Add purchases from suppliers
- Increase stock automatically

#### 🔁 Return Invoices
- Return products to suppliers
- Update stock automatically

---

### 👥 Customers & Suppliers

#### Customers
- ➕ Add customers
- ✏️ Update customers
- 📄 View customer history

#### Suppliers
- ➕ Add suppliers
- ✏️ Manage supplier records

---

### 🔔 Notifications
- 📬 User notifications
- 🔴 Unread notifications counter
- ✅ Mark as read
- 🗑 Delete notifications

---

### 📊 Reports Dashboard
- 📅 Daily report
- 📆 Monthly report
- 📈 Yearly report
- 🧾 Custom date range reports
- 🏆 Top selling products
- ⚠️ Low stock alerts
- 📊 Statistics overview

---

## 🛠️ Tech Stack

### Backend
- Bun + Express 5
- Prisma ORM
- MySQL
- JWT Authentication
- bcrypt

---

### Frontend
- React 19
- Vite
- React Query
- Axios
- TailwindCSS
- React Router
- Recharts

---

## 💡 Notes
- Authentication handled with JWT middleware
- Role permissions via custom middleware
- Prisma ORM for scalable database management
- Clean modular architecture (routes → controllers → services)

---

## ⚡ Automation Features

### 💸 Discount Scheduler
- Auto update expired discounts

### 🛒 Order Sync
- Auto update reserved expired orders

### 📦 Stock Management
- Auto stock update with invoices

---

## 📡 API Modules

- 👤 Users
- 📚 Products
- 🗂 Categories
- 🛒 Orders
- 💳 Payment Methods
- 💸 Discounts
- 🧾 Invoices
- 👥 Customers
- 🚚 Suppliers
- 🔔 Notifications
- 📊 Reports

---

## 🎨 Badges

[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev/)
[![Bun](https://img.shields.io/badge/Bun-latest-black)](https://bun.sh/)
[![Express](https://img.shields.io/badge/Express-5-lightgrey)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-black)](https://prisma.io/)
[![MySQL](https://img.shields.io/badge/MySQL-8-blue)](https://mysql.com/)

---

## 🛠 Future Improvements
- 📄 PDF invoice export
- 📱 Mobile app
- 📊 Advanced analytics dashboard
- 🔍 Barcode scanner support
- 🌍 Multi branch support

---

## 👨‍💻 Author

**Shehab Ahmed**
