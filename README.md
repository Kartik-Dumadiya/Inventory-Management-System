# 📦 Inventory Management System

A modern, real-time inventory management system built with React.js frontend and Node.js backend, designed for hyperlocal businesses to efficiently track products, manage stock levels, and monitor inventory movements.

## 🌟 Features

### 📊 **Dashboard & Analytics**
- **Real-time inventory overview** with interactive charts
- **Stock level indicators** (In Stock, Low Stock, Out of Stock)
- **Category-wise analytics** and inventory distribution
- **Recent activity feed** with stock movements
- **Alert system** for low stock and critical items


### 🎯 **Product Management**
- **Comprehensive product catalog** with detailed information
- **SKU-based tracking** for unique product identification

- **Category organization** with customizable classifications
- **Pricing management** with unit price tracking
- **Product search and filtering** capabilities

### ⚡ **Inventory Rules & Alerts**
- **Customizable low stock thresholds** per product
- **Automated alert generation** for critical stock levels
- **Rule-based inventory management** for optimal stock control
- **Proactive notifications** to prevent stockouts

## 🛠️ Tech Stack

### **Frontend**
- **React 18** - Modern React with hooks and functional components
- **React Router** - Client-side routing and navigation
- **Tailwind CSS** - Utility-first styling framework
- **Lucide React** - Beautiful, customizable icons
- **Recharts** - Interactive charts and data visualization
- **Axios** - HTTP client for API communication

### **Backend**
- **Node.js** - JavaScript runtime environment
- **Express.js** - Fast, unopinionated web framework
- **PostgreSQL** - Robust relational database
- **CORS** - Cross-Origin Resource Sharing support
- **RESTful API** - Clean, standardized API endpoints

### **Database Schema**
```sql
📋 Products Table
├── product_id (Primary Key)
├── name (Product name)
├── sku (Stock Keeping Unit)
├── category (Product category)
├── unit_price (Product price)
├── created_at & updated_at

📊 Stock Movements Table
├── movement_id (Primary Key)
├── product_id (Foreign Key)
├── quantity_change (±integer)
├── reason (SALE, SHIPMENT_IN, SPOILAGE, etc.)
├── notes (Optional description)
├── created_at

⚙️ Inventory Rules Table
├── rule_id (Primary Key)
├── product_id (Foreign Key)
├── low_stock_threshold (Alert threshold)
├── created_at & updated_at
```

## 🚀 Getting Started

### **Prerequisites**
- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

### **Installation**

#### 1️⃣ **Clone the Repository**
```bash
git clone https://github.com/Kartik-Dumadiya/Inventory-Management-System.git
cd Inventory-Management-System
```

#### 2️⃣ **Database Setup**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE inventory_db;

# Connect to the database
\c inventory_db;

# Run the schema setup (copy from database/schema.sql)
```

#### 3️⃣ **Backend Setup**
```bash
cd backend

# Install dependencies
npm install

# Configure your database connection in .env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=inventory_db
DB_USER=postgres
DB_PASSWORD=your_password
PORT=5000

# Start the backend server
npm run dev
```

#### 4️⃣ **Frontend Setup**
```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

#### 5️⃣ **Access the Application**
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Database**: PostgreSQL on port 5432

## 📁 Project Structure

```
inventory-management/
├── 📂 frontend/
│   ├── 📂 public/
│   ├── 📂 src/
│   │   ├── 📂 components/
│   │   │   ├── InventoryTable.jsx
│   │   │   ├── InventoryOverview.jsx
│   │   │   ├── ProductAnalytics.jsx
│   │   │   ├── ProductInfo.jsx
│   │   │   ├── LedgerTable.jsx
│   │   │   ├── SalesChart.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── 📂 api/
│   │   │   ├── inventory.jsx
│   │   │   ├── ledger.jsx
│   │   │   ├── products.jsx
│   │   │   └── sales.jsx
│   │   ├── 📂 pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   └── ProductPage.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── App.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
|
├── 📂 backend/
│   ├── 📂 routes/
│   │   └── api.js
│   ├── 📂 src/
│   │   ├── app.js
│   │   ├── db.js
│   │   ├── server.js
│   │   └── setupDB.js
│   ├── 📂 database/
│   │   ├── Sample_data.sql
│   │   └── schema.sql
│   └── package.json
└── README.md
```
## 📊 Sample Data

The system comes with realistic sample data including:

### **Product Categories**
- 🥛 **Dairy** (Milk, Yogurt)
- 🔌 **Electronics** (Cables, Earbuds, Batteries)
- 🧴 **Personal Care** (Shampoo, Sanitizer, Soap)
- 🍝 **Food** (Pasta Sauce, Honey, Chocolate)
- 🏠 **Household** (Detergent, Toilet Paper)
- ☕ **Beverages** (Coffee, Tea, Water)
- 🍞 **Bakery** (Bread, Artisan items)
- 💊 **Health** (Vitamins, Supplements)

### **Stock Scenarios**
- **Out of Stock**: 5 products (Coffee, Earbuds, Honey, etc.)
- **Low Stock**: 5 products (Milk, Shampoo, Batteries, etc.)
- **In Stock**: 15+ products with healthy inventory levels
