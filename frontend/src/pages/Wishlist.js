import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { X, Trash2, ShoppingBag, Heart, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import './Wishlist.css';

const WishlistPage = ({ isOpen, onClose }) => {
    const [items, setItems] = useState([]);
    const user = JSON.parse(localStorage.getItem('user'));

    const getWishlist = async () => {
        if (!user?._id) return;
        try {
            const res = await axios.get(`http://localhost:5000/api/wishlist/${user._id}`);
            if (res.data.success) setItems(res.data.products);
        } catch (err) {
            console.log("Wishlist fetch error");
        }
    };

    useEffect(() => {
        if (isOpen) getWishlist();
        
        // Listen for updates from other components
        const handleUpdate = () => getWishlist();
        window.addEventListener('wishlistUpdated', handleUpdate);
        return () => window.removeEventListener('wishlistUpdated', handleUpdate);
    }, [isOpen]);

    const removeItem = async (prodId) => {
        await axios.post('http://localhost:5000/api/wishlist/toggle', {
            userId: user._id,
            product: { productId: prodId }
        });
        getWishlist();
        toast.success("Removed from favorites");
    };

    return (
        <>
            {/* Dark Overlay */}
            <div className={`wish-overlay ${isOpen ? 'active' : ''}`} onClick={onClose}></div>

            {/* Slide-out Panel */}
            <div className={`wish-sidebar ${isOpen ? 'open' : ''}`}>
                <div className="wish-side-header">
                    <div className="side-title">
                        <Heart size={25} fill="#db086a" color="white" />
                        <h2>My Favorites <span>({items.length})</span></h2>
                    </div>
                    <button className="close-side-btn" onClick={onClose}><X size={24} /></button>
                </div>

                <div className="wish-side-content">
                    {items.length === 0 ? (
                        <div className="side-empty">
                            <div className="empty-blob">❤️</div>
                            <p>Your wishlist is waiting to be filled!</p>
                            <button onClick={onClose} className="continue-shop">Keep Browsing</button>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.productId} className="wish-side-item">
                                <div className="side-item-img">
                                    <img src={item.image} alt={item.name} />
                                </div>
                                <div className="side-item-info">
                                    <h4>{item.name}</h4>
                                    <div className="side-price">₹{item.price}</div>
                                    <div className="side-actions">
                                        <button className="side-add-cart" onClick={() => toast.success("Added to Basket!")}>
                                            <ShoppingBag size={14} /> Add
                                        </button>
                                        <button className="side-remove" onClick={() => removeItem(item.productId)}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="wish-side-footer">
                        <button className="view-full-wishlist" onClick={() => { onClose(); /* navigate to full page if needed */ }}>
                            View Full Wishlist <ArrowRight size={16} />
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

export default WishlistPage;