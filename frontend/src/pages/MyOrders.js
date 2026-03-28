import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
    Package, Clock, ChevronRight, User, Mail, Search, TrendingUp, 
    X, Printer, Edit3, Check, RotateCcw, Camera, 
    Heart, ShoppingCart, Trash2, Plus, Minus 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Player } from '@lottiefiles/react-lottie-player';
import './MyOrders.css';

const MyOrders = () => {
    const [activeTab, setActiveTab] = useState('orders');
    const [orders, setOrders] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedOrder, setSelectedOrder] = useState(null);
    
    const [isEditing, setIsEditing] = useState(false);
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || {});
    const [tempName, setTempName] = useState(user?.username || "");

    const fetchData = async () => {
        if (!user?._id) return setLoading(false);
        try {
            // Fetch everything in parallel for better performance
            const [orderRes, wishRes, cartRes] = await Promise.all([
                fetch(`http://localhost:5000/api/order/user/${user._id}`).then(res => res.json()),
                axios.get(`http://localhost:5000/api/wishlist/${user._id}`),
                axios.get(`http://localhost:5000/api/cart/${user._id}`)
            ]);

            if (orderRes.success) {
                setOrders(orderRes.orders);
                setFilteredOrders(orderRes.orders);
            }
            if (wishRes.data.success) setWishlist(wishRes.data.products);
            if (cartRes.data.success) setCartItems(cartRes.data.cartData);

        } catch (error) {
            console.error("Error fetching data", error);
            toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // --- Fixed Quantity Logic ---
    const handleUpdateQty = async (productId, delta) => {
        const item = cartItems.find(i => i.productId === productId);
        if (!item) return;

        const newQuantity = item.quantity + delta;

        // 1. Handle removal if quantity drops to 0
        if (newQuantity < 1) {
            return handleRemove(productId);
        }

        // 2. Optimistic UI Update (Update state immediately so it feels fast)
        const updatedCart = cartItems.map(i => 
            i.productId === productId ? { ...i, quantity: newQuantity } : i
        );
        setCartItems(updatedCart);

        try {
            // 3. API Call: Make sure to send the absolute newQuantity
            // Using a specific 'update' endpoint is usually better, 
            // but if using 'add', ensure backend logic sets the value.
            const response = await axios.post('http://localhost:5000/api/cart/add', {
                userId: user._id,
                product: { ...item, quantity: delta } // Sending the difference (+1 or -1)
            });

            if (response.data.success) {
                window.dispatchEvent(new Event('cartUpdated')); 
            } else {
                fetchData(); // Rollback on failure
            }
        } catch (err) {
            toast.error("Update failed");
            fetchData(); // Rollback on failure
        }
    };

    const handleRemove = async (productId) => {
        if (!window.confirm("Remove this item from cart?")) return;
        try {
            await axios.post('http://localhost:5000/api/cart/remove', {
                userId: user._id,
                productId
            });
            toast.success("Item removed");
            fetchData();
            window.dispatchEvent(new Event('cartUpdated'));
        } catch (err) {
            toast.error("Remove failed");
        }
    };

    // Filter logic for Orders
    useEffect(() => {
        const results = orders.filter(order => 
            order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.items.some(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        setFilteredOrders(results);
    }, [searchTerm, orders]);

    // Profile & Wishlist Actions
    const removeFromWishlist = async (prodId) => {
        try {
            await axios.post('http://localhost:5000/api/wishlist/toggle', { 
                userId: user._id, 
                product: { productId: prodId } 
            });
            fetchData();
            toast.success("Removed from favorites");
            window.dispatchEvent(new Event('wishlistUpdated'));
        } catch (error) {
            toast.error("Failed to update wishlist");
        }
    };

    const handleUpdateProfile = () => {
        if (!tempName.trim()) return toast.error("Name cannot be empty");
        const updatedUser = { ...user, username: tempName };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        setIsEditing(false);
        toast.success("Profile updated!");
    };

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            const response = await axios.post(`http://localhost:5000/api/orders/status`, { orderId, status: 'Cancelled' });
            if (response.data.success) {
                toast.success("Order cancelled");
                fetchData();
            }
        } catch (error) {
            toast.error("Error cancelling order");
        }
    };

    if (loading) return <div className="loader-container"><div className="loader"></div><p>Loading your Dashboard...</p></div>;

    return (
        <div className="orders-page">
            {/* --- Profile Header --- */}
            <div className="profile-section">
                <div className="profile-card">
                    <div className="profile-avatar-container" onClick={() => document.getElementById('user-image-input').click()}>
                        {user.profilePic ? <img src={user.profilePic} alt="Profile" className="user-profile-img" /> : <div className="user-placeholder"><User size={40} /></div>}
                        <div className="upload-overlay"><Camera size={16} /></div>
                        <input type="file" id="user-image-input" hidden accept="image/*" onChange={(e) => {
                             const file = e.target.files[0];
                             if (file) {
                                 const reader = new FileReader();
                                 reader.onloadend = () => {
                                     const updatedUser = { ...user, profilePic: reader.result };
                                     localStorage.setItem('user', JSON.stringify(updatedUser));
                                     setUser(updatedUser);
                                     toast.success("Photo updated!");
                                 };
                                 reader.readAsDataURL(file);
                             }
                        }} />
                    </div>

                    <div className="profile-info">
                        {isEditing ? (
                            <div className="edit-input-group">
                                <input type="text" value={tempName} onChange={(e) => setTempName(e.target.value)} className="profile-edit-input" autoFocus />
                                <button className="icon-save-btn" onClick={handleUpdateProfile}><Check size={18}/></button>
                                <button className="icon-cancel-btn" onClick={() => {setIsEditing(false); setTempName(user.username)}}><RotateCcw size={18}/></button>
                            </div>
                        ) : (
                            <div className="name-display-group">
                                <h2>{user?.username || "Farmer Guest"}</h2>
                                <button className="edit-trigger-btn" onClick={() => setIsEditing(true)}><Edit3 size={16} /></button>
                            </div>
                        )}
                        <div className="profile-meta">
                            <span><Mail size={14} /> {user?.email}</span>
                            <span><Package size={14} /> {orders.length} Orders</span>
                        </div>
                    </div>
                </div>
                
                <div className="stats-grid">
                    <div className="stat-mini-card">
                        <TrendingUp size={20} />
                        <div><p>Total Spent</p><h4>₹{orders.reduce((s, o) => s + (o.status !== 'Cancelled' ? o.amount : 0), 0).toLocaleString()}</h4></div>
                    </div>
                    <div className="stat-mini-card">
                        <Heart size={20} color="#ef4444" />
                        <div><p>Wishlist</p><h4>{wishlist.length} Items</h4></div>
                    </div>
                </div>
            </div>

            {/* --- Navigation Tabs --- */}
            <div className="dashboard-tabs">
                <button className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>
                    <Package size={18} /> My Orders
                </button>
                <button className={activeTab === 'wishlist' ? 'active' : ''} onClick={() => setActiveTab('wishlist')}>
                    <Heart size={18} /> Wishlist
                </button>
                <button className={activeTab === 'cart' ? 'active' : ''} onClick={() => setActiveTab('cart')}>
                    <ShoppingCart size={18} /> My Cart
                </button>
            </div>

            <div className="orders-container">
                {activeTab === 'orders' && (
                    <div className="tab-content">
                        <div className="search-wrapper">
                            <div className="search-box">
                                <Search size={18} />
                                <input type="text" placeholder="Search Orders..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                            </div>
                        </div>
                        <div className="section-title"><h3>Recent Purchases</h3><div className="title-line"></div></div>
                        
                        {filteredOrders.length === 0 ? (
                            <div className="no-orders">

                                <div style={{ height: '200px', width: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '64px' }}>📦</div>
                                <h3>No orders found</h3>
                            </div>
                        ) : (
                            <div className="orders-list">
                                {filteredOrders.map((order) => (
                                    <div key={order._id} className="order-card">
                                        <div className="order-card-header">
                                            <div className="order-meta">
                                                <span className="order-date"><Clock size={14} /> {new Date(order.createdAt).toLocaleDateString()}</span>
                                                <span className="order-id-badge">#{order._id.slice(-8).toUpperCase()}</span>
                                            </div>
                                            <div className={`status-pill ${order.status?.toLowerCase()}`}>{order.status}</div>
                                        </div>
                                        <div className="order-items-preview">
                                            {order.items.map((item, i) => (
                                                <div key={i} className="mini-item">
                                                    <img src={item.image} alt={item.name} />
                                                    <div className="mini-info"><p>{item.name}</p><span>Qty: {item.quantity}</span></div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="order-card-footer">
                                            <h4>₹{order.amount.toLocaleString()}</h4>
                                            <div className="action-buttons">
                                                {order.status === 'Pending' && (
                                                    <button className="cancel-btn" onClick={() => handleCancelOrder(order._id)}>Cancel</button>
                                                )}
                                                <button className="details-link" onClick={() => setSelectedOrder(order)}>Track <ChevronRight size={16} /></button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

              {activeTab === 'wishlist' && (
    <div className="tab-content">
        <div className="section-title">
            <h3>My Favorites <Heart size={25} fill="#db086a" color="white" /></h3>
            <div className="title-line"></div>
        </div>

        {wishlist.length === 0 ? (
            <div className="no-orders">

                <div style={{ height: '200px', width: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '64px' }}>❤️</div>
                <h3>Your wishlist is empty</h3>
                <button className="shop-now-btn" onClick={() => window.location.href='/shop'}>Explore Products</button>
            </div>
        ) : (
            <div className="wishlist-grid-wrapper"> {/* New Grid Wrapper */}
                {wishlist.map((item) => (
                    <div key={item.productId} className="order-card wishlist-card-grid">
                        <div className="order-card-header">
                            <span className="order-id-badge">ID: {item.productId.slice(-6).toUpperCase()}</span>
                            <div className="status-pill in-stock">In Stock</div>
                        </div>

                        <div className="order-items-preview">
                            <div className="mini-item">
                                <img src={item.image} alt={item.name} className="wishlist-img-large" />
                                <div className="mini-info">
                                    <p className="wishlist-item-name">{item.name}</p>
                                    <span className="wishlist-item-category">Fresh Produce</span>
                                </div>
                            </div>
                        </div>

                        <div className="order-card-footer">
                            <h4 className="wishlist-price">₹{item.price.toLocaleString()}</h4>
                            <div className="action-buttons">
                                <button className="cancel-btn" onClick={() => removeFromWishlist(item.productId)}>
                                    <Trash2 size={16} />
                                </button>
                                <button className="details-link view-btn-small" onClick={() => window.location.href = `/product/${item.productId}`}>
                                    View <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
)}

                {activeTab === 'cart' && (
                    <div className="tab-content">
                        <div className="section-title"><h3>Items in Your Cart</h3><div className="title-line"></div></div>
                        {cartItems.length > 0 ? (
                            <div className="cart-list-container">
                                <div className="cart-items-grid">
                                    {cartItems.map((item, index) => (
                                        <div key={item.productId || index} className="cart-item-card">
                                            <img src={item.image} alt={item.name} className="cart-item-img" />
                                            <div className="cart-item-details">
                                                <h4>{item.name}</h4>
                                                <p className="cart-item-price">₹{item.price}</p>
                                                <div className="dashboard-qty-controls">
                                                    <button onClick={() => handleUpdateQty(item.productId, -1)} className="qty-btn"><Minus size={14} /></button>
                                                    <span className="qty-val">{item.quantity}</span>
                                                    <button onClick={() => handleUpdateQty(item.productId, 1)} className="qty-btn"><Plus size={14} /></button>
                                                </div>
                                            </div>
                                            <div className="cart-card-actions">
                                                <button className="dashboard-remove-btn" onClick={() => handleRemove(item.productId)}><Trash2 size={18} /></button>
                                                <button className="view-cart-btn" onClick={() => window.location.href='/checkout'}>Checkout</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="cart-summary-footer">
                                    <div className="total-box">
                                        <span>Total Amount: <strong>₹{cartItems.reduce((acc, i) => acc + (i.price * i.quantity), 0).toLocaleString()}</strong></span>
                                    </div>
                                    <button className="shop-now-btn primary" onClick={() => window.location.href='/checkout'}>Proceed to Checkout</button>
                                </div>
                            </div>
                        ) : (
                            <div className="no-orders">
                                <div style={{ height: '200px', width: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '64px' }}>🛒</div>
                                <h3>Your cart is empty 🌱</h3>
                                <button className="shop-now-btn" onClick={() => window.location.href='/shop'}>Start Shopping</button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* --- Track Order Modal --- */}
            {selectedOrder && (
                <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Order # {selectedOrder._id.slice(-6)}</h3>
                            <button className="close-btn" onClick={() => setSelectedOrder(null)}><X size={20}/></button>
                        </div>
                        <div className="invoice-scroll">
                            <div className="invoice-section">
                                <h4>Shipping To:</h4>
                                <p>{selectedOrder.address.firstName} {selectedOrder.address.lastName}</p>
                                <p>{selectedOrder.address.address}, {selectedOrder.address.city}</p>
                            </div>
                            <div className="invoice-section">
                                <h4>Items</h4>
                                {selectedOrder.items.map((item, idx) => (
                                    <div key={idx} className="invoice-item">
                                        <span>{item.name} x {item.quantity}</span>
                                        <span>₹{item.price * item.quantity}</span>
                                    </div>
                                ))}
                                <div className="invoice-total">
                                    <strong>Total: ₹{selectedOrder.amount}</strong>
                                </div>
                            </div>
                        </div>
                        <button className="print-btn" onClick={() => window.print()}><Printer size={16} /> Print</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyOrders;