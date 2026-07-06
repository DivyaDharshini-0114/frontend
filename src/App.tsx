import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// Context
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Components
import Navigation from './components/common/Navigation';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages - Customer
import HomePage from './pages/customer/HomePage';
import RestaurantListing from './pages/customer/RestaurantListing';
import RestaurantDetails from './pages/customer/RestaurantDetails';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';
import OrderHistoryPage from './pages/customer/OrderHistoryPage';
import UserProfilePage from './pages/customer/UserProfilePage';


// Pages - Restaurant
import RestaurantDashboard from './pages/restaurant/RestaurantDashboard';
import MenuManagement from './pages/restaurant/MenuManagement';
import OrderManagement from './pages/restaurant/OrderManagement';
import RestaurantProfile from './pages/restaurant/RestaurantProfile';
import RestaurantAnalytics from './pages/restaurant/RestaurantAnalytics';
// Pages - Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import RestaurantManagement from './pages/admin/RestaurantManagement';
import AdminAnalytics from './pages/admin/AdminAnalytics';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
// import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="App">
            <Navigation />
            
            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/restaurants" element={<RestaurantListing />} />
                <Route path="/restaurant/:id" element={<RestaurantDetails />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
      

                {/* Customer Routes */}
                <Route path="/cart" element={<ProtectedRoute roles={['CUSTOMER']}><CartPage /></ProtectedRoute>} />
                <Route path="/checkout" element={<ProtectedRoute roles={['CUSTOMER']}><CheckoutPage /></ProtectedRoute>} />
                <Route path="/order/:orderId" element={<ProtectedRoute roles={['CUSTOMER']}><OrderTrackingPage /></ProtectedRoute>} />
                <Route path="/orders" element={<ProtectedRoute roles={['CUSTOMER']}><OrderHistoryPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute roles={['CUSTOMER']}><UserProfilePage /></ProtectedRoute>} />


                {/* Restaurant Routes */}
                <Route path="/restaurant/dashboard" element={<ProtectedRoute roles={['RESTAURANT']}><RestaurantDashboard /></ProtectedRoute>} />
                <Route path="/restaurant/menu" element={<ProtectedRoute roles={['RESTAURANT']}><MenuManagement /></ProtectedRoute>} />
                <Route path="/restaurant/orders" element={<ProtectedRoute roles={['RESTAURANT']}><OrderManagement /></ProtectedRoute>} />
                <Route path="/restaurant/profile" element={<ProtectedRoute roles={['RESTAURANT']}><RestaurantProfile /></ProtectedRoute>} />
                <Route path="/restaurant/analytics" element={<ProtectedRoute roles={['RESTAURANT']}><RestaurantAnalytics /></ProtectedRoute>} />
                {/* Admin Routes */}
                <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><UserManagement /></ProtectedRoute>} />
                <Route path="/admin/restaurants" element={<ProtectedRoute roles={['ADMIN']}><RestaurantManagement /></ProtectedRoute>} />
                <Route path="/admin/analytics" element={<ProtectedRoute roles={['ADMIN']}><AdminAnalytics /></ProtectedRoute>} />

                {/* 404 Route */}
                <Route path="*" element={
                  <div className="container mt-5 text-center">
                    <h2>404 - Page Not Found</h2>
                    <p>The page you're looking for doesn't exist.</p>
                  </div>
                } />
              </Routes>
            </main>

            <Footer />
            
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;