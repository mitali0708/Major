const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Contact = require('../models/Contact');

const getDashboardStats = async (req, res) => {
    try {
        const totalOrders = await Order.countDocuments();
        const totalProducts = await Product.countDocuments();
        const totalUsers = await User.countDocuments();
        const totalInquiries = await Contact.countDocuments(); // Inquiries count

        // Total Revenue logic
        const orders = await Order.find({});
        const totalRevenue = orders.reduce((acc, order) => acc + (order.amount || 0), 0);

        res.status(200).json({
            success: true,
            stats: { 
                totalOrders, 
                totalProducts, 
                totalUsers, 
                totalRevenue, 
                totalInquiries 
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getDashboardStats };