import React, { useEffect, useState } from 'react';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './CartSidebar.css';

const CartSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]); // Ab data yahan store hoga
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user'));

  // --- 1. Database se Cart Fetch karne ka function ---
  const fetchCartFromDB = async () => {
    if (!user?._id) return;
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/api/cart/${user._id}`);
      if (res.data.success) {
        setCartItems(res.data.cartData || []);
      }
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  // --- 2. Side Effects ---
  useEffect(() => {
    if (isOpen) {
      fetchCartFromDB();
    }

    const handleUpdate = () => fetchCartFromDB();
    window.addEventListener('cartUpdated', handleUpdate);

    return () => window.removeEventListener('cartUpdated', handleUpdate);
  }, [isOpen]);

  // --- 3. Quantity Update Logic ---
  const handleUpdateQty = async (productId, delta) => {
    try {
      const item = cartItems.find(i => i.productId === productId);
      if (!item) return;

      // Agar quantity 1 se kam ho rahi ho toh remove kar do
      if (item.quantity + delta < 1) {
        return handleRemove(productId);
      }

      await axios.post('http://localhost:5000/api/cart/add', {
        userId: user._id,
        product: { ...item, quantity: delta } // Backend delta handle karega
      });
      fetchCartFromDB(); 
    } catch (err) {
      toast.error("Update failed");
    }
  };

  // --- 4. Remove Item Logic ---
  const handleRemove = async (productId) => {
    try {
      await axios.post('http://localhost:5000/api/cart/remove', {
        userId: user._id,
        productId
      });
      toast.success("Item removed");
      fetchCartFromDB();
    } catch (err) {
      toast.error("Remove failed");
    }
  };

  // Calculations
  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const shippingThreshold = 500;
  const progress = Math.min((subtotal / shippingThreshold) * 100, 100);

  const handleCheckout = () => {
    if (cartItems.length > 0) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
      onClose();
      navigate('/checkout');
    } else {
      toast.error("Your cart is empty!");
    }
  };

  return (
    <>
      <div className={`cart-overlay ${isOpen ? 'active' : ''}`} onClick={onClose}></div>

      <div className={`cart-sidebar ${isOpen ? 'active' : ''}`}>
        <div className="cart-header">
          <div className="header-title">
            <ShoppingBag size={22} color="#4caf50" />
            <span>My Basket ({cartItems.length})</span>
          </div>
          <button className="close-cart-btn" onClick={onClose}><X size={24} /></button>
        </div>

        {cartItems.length > 0 && (
          <div className="shipping-notice">
            <p>{subtotal >= shippingThreshold ? "🎉 FREE Shipping!" : `Add ₹${shippingThreshold - subtotal} for FREE shipping`}</p>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}

        <div className="cart-body">
          {loading ? (
            <p className="loading-text">Updating...</p>
          ) : cartItems.length === 0 ? (
            <div className="empty-cart-state">
              <div className="empty-icon">🛒</div>
              <h4>Your basket is empty</h4>
              <button onClick={onClose} className="return-shop-btn">Start Shopping</button>
            </div>
          ) : (
            <div className="cart-items-list">
              {cartItems.map((item) => (
                <div key={item.productId} className="cart-card">
                  <div className="cart-img-box">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="cart-info">
                    <h5>{item.name}</h5>
                    <span className="cart-item-price">₹{item.price}.00</span>
                    <div className="cart-item-actions">
                      <div className="qty-selector">
                        <button onClick={() => handleUpdateQty(item.productId, -1)}><Minus size={14} /></button>
                        <span>{item.quantity}</span>
                        <button onClick={() => handleUpdateQty(item.productId, 1)}><Plus size={14} /></button>
                      </div>
                      <button className="delete-item-btn" onClick={() => handleRemove(item.productId)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="summary-row">
              <span>Subtotal</span>
              <span className="summary-total">₹{subtotal}.00</span>
            </div>
            <button className="main-checkout-btn" onClick={handleCheckout}>
              Checkout Now <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartSidebar;