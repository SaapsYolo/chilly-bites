# Chilly Bites 🌶️🍔

Chilly Bites is a modern food ordering mobile application built with React Native (Expo) and a Node.js/Express backend. It features a seamless ordering experience for customers and a comprehensive Point of Sale (POS) system for administrators.

## 🚀 Features

### Customer App
- **User Authentication**: Secure signup and login functionality.
- **Menu Browsing**: Browse a variety of meals with detailed descriptions and images.
- **Cart Management**: Add items to cart, adjust quantities, and view total cost.
- **Order Tracking**: Real-time updates on order status.
- **Profile Management**: Update delivery address and personal details.

### Admin Dashboard (POS)
- **Role-Based Access**: Specialized dashboard for Super Admins.
- **Order Management**: View and update order statuses (Pending, Preparing, Ready, Delivered).
- **Menu Management**: Add, update, and remove menu items dynamically.
- **POS System**: Create orders directly from the admin interface for walk-in customers.

## 🛠️ Tech Stack

### Frontend
- **Framework**: [Expo](https://expo.dev/) (React Native)
- **Navigation**: Expo Router (File-based routing)
- **Styling**: React Native StyleSheet & Vector Icons
- **State Management**: React Context API (`CartContext`, `OrderContext`)
- **HTTP Client**: Fetch API / Custom API utilities

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (with Mongoose ODM)
- **Authentication**: JSON Web Tokens (JWT) & Bcrypt
- **Image Uploads**: Multer

## 📂 Project Structure

```
chilly-bites/
├── app/                 # Expo Router pages & screens
│   ├── (tabs)/          # Customer tab navigation
│   └── admin/           # Admin dashboard screens
├── backend/             # Node.js Express Server
│   ├── models/          # Mongoose Database Models
│   ├── routes/          # API Routes
│   └── server.js        # Server entry point
├── components/          # Reusable React components
├── context/             # Global State (Cart, Auth, Orders)
└── utils/               # Helper functions & constants
```

## ⚡ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- MongoDB Instance (Local or Atlas)
- Expo Go App (for testing on device)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/chilly-bites.git
cd chilly-bites
```

### 2. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder with your MongoDB URI and JWT Secret:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

Start the server:
```bash
npm start
# OR for development with nodemon
npm run dev
```

### 3. Frontend Setup
Navigate back to the root directory and install dependencies:
```bash
cd ..
npm install
```

Start the Expo development server:
```bash
npm start
```
Scan the QR code with the Expo Go app on your phone or run on an emulator/simulator.

## 📱 Usage
- **Customer**: Sign up for an account to start ordering.
- **Admin**: Log in with admin credentials to access the POS dashboard.

## 🤝 Contributing
Contributions are welcome! Please fork the repository and submit a pull request.

## 📄 License
This project is licensed under the ISC License.
