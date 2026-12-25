# 🦉 Owls Cafe – Restaurant Management System

Owls Cafe is a full-stack restaurant management system built using the MERN stack. It provides an easy food ordering experience for customers and management tools for restaurant staff, chefs, and administrators.

## 🚀 Features

- **QR-Based Ordering:** Customers can scan a QR code and order food using their Hut number.
- **Online Menu:** Browse food categories and available dishes.
- **Real-Time Order Tracking:** Track order status with live updates.
- **Staff Dashboard:** Manage and process customer orders.
- **Chef Dashboard:** View orders and update cooking status.
- **Admin Dashboard:** Manage dishes, orders, and restaurant operations.
- **Event Booking:** Customers can submit event booking requests.
- **Real-Time Updates:** Live communication using Socket.IO.

## 🛠️ Tech Stack

**Frontend:**
- React.js
- Tailwind CSS
- JavaScript

**Backend:**
- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO

**Tools & Deployment:**
- Git & GitHub
- Vercel

## 📁 Project Structure

```text
Owls/
│
├── client/          # Customer frontend
├── staff-client/    # Staff and admin frontend
├── server/          # Backend API
└── README.md
```

## ⚙️ Installation & Setup

**1. Clone the repository**

```bash
git clone https://github.com/Md-Taha01/Cafe-Management-.git
```

**2. Install dependencies**

Backend:
```bash
cd server
npm install
```

Customer frontend:
```bash
cd ../client
npm install
```

Staff frontend:
```bash
cd ../staff-client
npm install
```

**3. Configure environment variables**

Create a `.env` file inside the server folder and add the required configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Add any other environment variables required by your project.

**4. Start the application**

Start the backend:
```bash
cd server
npm run dev
```

Start the customer frontend:
```bash
cd client
npm run dev
```

Start the staff frontend:
```bash
cd staff-client
npm run dev
```

## 🎯 Project Goal

The goal of Owls Cafe is to simplify restaurant operations by bringing customer ordering, kitchen management, staff activities, and administration together in one platform.

## 👨‍💻 Developer

**Taha Siddiqui**

GitHub: [Md-Taha01](https://github.com/Md-Taha01)

---

*Built with ❤️ using the MERN Stack.*
