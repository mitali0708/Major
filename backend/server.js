const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Route Imports
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/auth'); 
const orderRoutes = require('./routes/orderRoutes'); 
const wishlistRoutes = require('./routes/wishlist');
const cartRoutes = require('./routes/cartRoute');
const contactRoute = require('./routes/contactRoute'); 
const reviewRoutes = require('./routes/reviewRoute');
const adminRoutes = require('./routes/adminRoute');
const userRouter = require('./routes/userRoute');

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); 

// Database Connection
mongoose.connect('mongodb://127.0.0.1:27017/farmmart')
    .then(() => console.log("Connected to FarmMart Database! 🌿"))
    .catch(err => console.log("Connection Error:", err));

// --- Routes Configuration ---

// 🎯 FIX 1: Frontend '/api/product/list' fetch kare che, etle ahi 'product' (singular) rakho
app.use('/api/product', productRoutes); 

// 🎯 FIX 2: Frontend '/api/order/list' fetch kare che, etle ahi 'order' (singular) rakho
app.use('/api/order', orderRoutes); 

// Bija routes
app.use('/api/auth', authRoutes); 
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/admin', adminRoutes);

// Review & Contact
app.use('/api/contact', contactRoute); 
app.use('/api', reviewRoutes);

// User List mate (AdminHome mate jaruri)
app.use('/api/user', userRouter);

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));