import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineShoppingCart } from "react-icons/hi";
import { FaBoxOpen, FaSignOutAlt } from "react-icons/fa";
import { RiArrowDropDownLine } from "react-icons/ri";
import { Heart } from "lucide-react";
import axios from 'axios';
import WishlistPage from "../pages/Wishlist"; // Path check kar lena
import "./Navbar.css";

function Navbar({ setIsCartOpen }) {
  const [cartCount, setCartCount] = useState(0);
  const [wishCount, setWishCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  // --- 1. Cart Count Logic ---
  const updateCartCount = () => {
    const savedCart = localStorage.getItem('myOrganicCart');
    if (savedCart) {
      const items = JSON.parse(savedCart);
      const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
      setCartCount(totalItems);
    } else {
      setCartCount(0);
    }
  };

  // --- 2. Wishlist Count Logic ---
  const updateWishCount = async () => {
    if (!user?._id) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/wishlist/${user._id}`);
      if (res.data.success) {
        setWishCount(res.data.products.length);
      }
    } catch (err) {
      console.log("Wishlist count error:", err);
    }
  };

  useEffect(() => {
    // Initial Load
    updateCartCount();
    updateWishCount();

    // Event Listeners for Real-time updates
    window.addEventListener('storage', updateCartCount);
    window.addEventListener('cartUpdated', updateCartCount);
    window.addEventListener('wishlistUpdated', updateWishCount); // Custom event
    
    return () => {
      window.removeEventListener('storage', updateCartCount);
      window.removeEventListener('cartUpdated', updateCartCount);
      window.removeEventListener('wishlistUpdated', updateWishCount);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setShowDropdown(false);
    navigate('/auth');
    window.location.reload(); 
  };

  return (
    <nav className="navbar">
      {/* Logo Section */}
      <div className="logo" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>
        Farm<span>Market</span>
      </div>

      {/* Navigation Links */}
      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/shop">Shop</Link></li>
        <li><Link to="/about">About</Link></li>
        <li><Link to="/blog">Blog</Link></li>
        <li><Link to="/review">Review</Link></li>
        <li><Link to="/contact">Contact</Link></li>
        <li><Link to="/farmer-register">Farmer</Link></li>
      </ul>

      {/* Right Side Icons */}
      <div className="nav-right">
        
        {/* Wishlist Icon with Wow Count */}
        <div className="nav-icon-wrapper wish-trigger" onClick={() => setIsWishlistOpen(true)}>
          <Heart size={24} className={wishCount > 0 ? "heart-active" : ""} />
          {wishCount > 0 && <span className="navbar-badge wish-badge-color">{wishCount}</span>}
        </div>

        {/* Sidebar Popup (Wishlist) */}
        <WishlistPage 
          isOpen={isWishlistOpen} 
          onClose={() => setIsWishlistOpen(false)} 
        />

        {/* Cart Icon with Count */}
        <div className="nav-icon-wrapper cart-trigger" onClick={() => setIsCartOpen(true)}>
          <HiOutlineShoppingCart size={26} />
          {cartCount > 0 && <span className="navbar-badge cart-badge-color">{cartCount}</span>}
        </div>

        {/* Profile Dropdown */}
        {user ? (
          <div className="user-profile-wrapper">
            <div 
              className={`profile-trigger ${showDropdown ? 'active' : ''}`} 
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <div className="avatar-circle">
                {user.username?.charAt(0).toUpperCase()}
              </div>
              <span className="user-name">{user.username}</span>
              <RiArrowDropDownLine size={24} className={showDropdown ? 'rotate' : ''} />
            </div>

            {showDropdown && (
              <div className="profile-dropdown-menu">
                <Link to="/my-orders" onClick={() => setShowDropdown(false)}>
                  <FaBoxOpen /> My Orders
                </Link>
                <div className="dropdown-divider"></div>
                <button onClick={handleLogout} className="logout-btn">
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/auth" className="login-btn">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;