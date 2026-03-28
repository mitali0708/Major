import React, { useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

// Components
import Navbar from "./components/Navbar";
import CartSidebar from "./components/CartSidebar";

// User Pages
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Contact from "./pages/Contact";
import About from "./pages/About";
import Blog from "./pages/Blog";
import Review from "./pages/Review";
import Auth from "./pages/Auth";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import MyOrders from "./pages/MyOrders";
import WishlistPage from "./pages/Wishlist";
import Analytics from "./pages/Analytics";

// Admin Pages - Path Error Fix (Ensure folder name is 'admin' lowercase)
import AdminDashboard from './pages/admin/AdminDashboard'; 
import AddProduct from "./pages/admin/AddProduct";
import ProductList from "./pages/admin/ProductList";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminReviews from "./pages/admin/AdminReviews";

function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const location = useLocation();

  // --- 1. NAVBAR HIDE LOGIC ---
  // In list waale paths par Navbar nahi dikhega
  const hideNavbarRoutes = [
    '/admin',
    '/my-orders',
    '/order-success',
    '/auth',
    '/analytics',
    '/add',
    '/products',
    '/customer',
    '/admin-orders'
  ];

  const shouldHideNavbar = hideNavbarRoutes.some(path => 
    location.pathname.startsWith(path)
  );

  // --- 2. GLOBAL ADD TO CART FUNCTION ---
  const addToCart = async (product) => {
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user || !user._id) {
      toast.error("Please login to add items to cart!");
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/cart/add', {
        userId: user._id,
        product: {
          productId: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: 1
        }
      });

      if (response.data.success) {
        toast.success(`${product.name} added to cart!`);
        window.dispatchEvent(new Event('cartUpdated'));
        setIsCartOpen(true); 
      }
    } catch (error) {
      console.error("Cart Error:", error);
      toast.error("Failed to add to database");
    }
  };

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />

      {/* Navbar conditionally render ho raha hai */}
      {!shouldHideNavbar && <Navbar setIsCartOpen={setIsCartOpen} />}
      
      <CartSidebar 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
      />

      {/* Main Content Wrapper for spacing */}
      <div className={shouldHideNavbar ? "full-screen" : "page-container"}>
        <Routes>
          {/* User Routes */}
          <Route path="/" element={<Home addToCart={addToCart} />} />
          <Route path="/shop" element={<Shop addToCart={addToCart} />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/review" element={<Review />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/my-orders" element={<MyOrders />} />
          
          {/* Admin & Management Routes */}
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/customer" element={<AdminCustomers />} />
          <Route path="/admin/*" element={<AdminDashboard/>} />
          <Route path="/add" element={<AddProduct/>} />
          <Route path="/products" element={<ProductList/>} />
          <Route path="/admin-orders" element={<AdminOrders/>} />
          <Route path="/adminreviews" element={<AdminReviews/>}/>
        </Routes>
      </div>
    </>
  );
}

export default App;