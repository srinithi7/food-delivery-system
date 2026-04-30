# 🍕 FoodExpress - Online Food Delivery System

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![SOAP](https://img.shields.io/badge/SOAP-Service-orange)

A complete Online Food Delivery System built as a college assignment project. Features a beautiful custom UI with warm food-themed colors and both REST and SOAP APIs.

## 📋 Table of Contents

- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [API Documentation](#api-documentation)
- [SOAP Operations](#soap-operations)
- [Testing](#testing)
- [Screenshots](#screenshots)

## 🏗 Architecture

```
┌──────────────────────────────────────────────────────────┐
│                      Frontend (React)                    │
│                  Port: 5173 (Vite)                       │
│  ┌──────────┐  ┌──────────┐  ┌─────────────────────┐  │
│  │  Home    │  │  Orders  │  │     SOAP Demo       │  │
│  └────┬─────┘  └────┬─────┘  └────────┬────────────┘  │
│       │              │                  │                │
└───────┼──────────────┼──────────────────┼────────────────┘
        │              │                  │
        │    REST API  │    SOAP XML     │
        │              │                  │
┌───────┼──────────────┼──────────────────┼────────────────┐
│       ▼              ▼                  ▼                │
│  ┌─────────────────────────────────────────────────┐   │
│  │              Backend (Node.js + Express)          │   │
│  │         REST: Port 5000  |  SOAP: Port 8000     │   │
│  └─────────────────────────────────────────────────┘   │
│                        │                                │
│                        ▼                                │
│         ┌──────────────────────────┐                    │
│         │   In-Memory Data Store   │                    │
│         └──────────────────────────┘                    │
└──────────────────────────────────────────────────────────┘
```

## 🛠 Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Node.js, Express.js |
| SOAP Service | strong-soap |
| Frontend | React.js (Vite) |
| Styling | Custom CSS (No Tailwind/Bootstrap) |
| HTTP Client | Axios |
| Testing | Postman Collection |
| Database | In-memory Array |

## 📁 Project Structure

```
food-delivery-system/
├── backend/
│   ├── server.js           # REST API server
│   ├── soapServer.js       # SOAP service server
│   ├── routes/
│   │   └── orders.js       # Order routes
│   ├── services/
│   │   └── orderService.js # Business logic + data store
│   ├── wsdl/
│   │   └── FoodDelivery.wsdl # WSDL definition
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css         # Global styles + CSS variables
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── PlaceOrder.jsx
│   │   │   ├── OrderList.jsx
│   │   │   ├── OrderCard.jsx
│   │   │   └── CancelOrder.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Orders.jsx
│   │   │   └── SoapDemo.jsx
│   │   └── api/
│   │       └── orderApi.js
│   ├── index.html
│   └── package.json
├── postman/
│   └── FoodDelivery_Collection.json
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm (v8 or higher)

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd food-delivery-system
```

### Step 2: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 3: Setup Firebase
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Go to Project Settings → Service Accounts
4. Generate a new private key and download the JSON file
5. Place the file as `backend/service-account-key.json`

### Step 3: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### Step 4: Start the Backend Server
```bash
cd backend
npm run dev
```
Backend REST API runs on `http://localhost:5000`
SOAP Service runs on `http://localhost:8000`

### Step 5: Start the Frontend
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173`

### Quick Start (Both servers)
```bash
# From root directory
npm run dev
```

## 📡 API Documentation

### REST Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/orders` | Place a new order |
| GET | `/api/orders` | Get all orders |
| GET | `/api/orders/:id` | Get order by ID |
| PATCH | `/api/orders/:id/status` | Update delivery status |
| DELETE | `/api/orders/:id` | Cancel order |

### Request/Response Examples

#### Place Order
```http
POST /api/orders
Content-Type: application/json

{
  "customerName": "John Doe",
  "restaurantName": "Pizza Palace",
  "foodItems": [
    { "name": "Margherita Pizza", "qty": 1, "price": 12.99 }
  ],
  "totalAmount": 12.99
}
```

#### Response (201)
```json
{
  "id": "uuid-generated",
  "customerName": "John Doe",
  "restaurantName": "Pizza Palace",
  "foodItems": [...],
  "totalAmount": 12.99,
  "deliveryStatus": "Pending",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### Error Responses

| Status Code | Message | Condition |
|-------------|---------|-----------|
| 400 | "Missing required fields: [list]" | Required fields missing |
| 404 | "Order with ID xxx not found" | Order not found |
| 400 | "Invalid status. Must be one of: [list]" | Invalid status value |
| 400 | "Cannot cancel a delivered order" | Cancel delivered order |
| 503 | "Restaurant is currently unavailable" | Restaurant name contains "CLOSED" |
| 402 | "Payment declined" | Total amount > 9999 |

## 🧼 SOAP Operations

| Operation | Description | Input | Output |
|-----------|-------------|-------|--------|
| PlaceOrder | Place a new order | customerName, restaurantName, foodItemsXML, totalAmount | orderId, status, message |
| GetOrderDetails | Get order by ID | orderId | Full order XML or fault |
| UpdateDeliveryStatus | Update order status | orderId, newStatus | success boolean, message |
| CancelOrder | Cancel an order | orderId | success boolean, message |

### SOAP Endpoint
```
http://localhost:8000/soap/FoodDeliveryService
```

### WSDL URL
```
http://localhost:8000/soap/FoodDeliveryService?wsdl
```

## 🧪 Testing

### Postman
1. Import the collection from `postman/FoodDelivery_Collection.json`
2. Set environment variable `baseUrl` to `http://localhost:5000`
3. Run the requests in order (Place Order first to set `orderId`)

### Test Cases Included
- ✅ Place Order
- ✅ Get All Orders
- ✅ Get Order By ID
- ✅ Update Delivery Status
- ✅ Cancel Order
- ❌ Missing Fields Test
- ❌ Invalid Order ID Test
- ❌ Restaurant Unavailable Test
- ❌ Payment Failure Test
- ❌ Cancel Delivered Order Test

### SoapUI
1. Create a new SOAP project
2. Use WSDL: `http://localhost:8000/soap/FoodDeliveryService?wsdl`
3. Test all four operations

## 🎨 UI Features

- **Custom Design**: Beautiful food-themed UI with warm colors
- **Color Palette**:
  - Primary: #E8490F (Deep Orange)
  - Secondary: #FFB703 (Gold)
  - Background: #FFF8F0 (Cream)
  - Dark: #1A1A2E (Charcoal)
- **Responsive**: Works on mobile, tablet, and desktop
- **Animations**: Smooth transitions, typewriter effect, floating emojis
- **Loading States**: Skeleton loaders and spinners
- **API Status Indicator**: Real-time backend connection status

## 📸 Screenshots

> Add your screenshots here:
> - Home page with hero section
> - Orders page with order cards
> - Place Order form
> - SOAP Demo page
> - Mobile responsive views

## 👨‍🎓 Student Information

**Name**: [Your Name]  
**Register Number**: [Your Register Number]  
**Course**: [Course Name]  
**Institution**: [Institution Name]

---

Made with ❤️ for college assignment
