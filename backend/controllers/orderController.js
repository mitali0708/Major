const Order = require("../models/Order");

// Admin mate badha orders fetch karva
const listOrders = async (req, res) => {
    try {
        // .sort({createdAt: -1}) thi nava orders pela dekhase
        const orders = await Order.find({}).sort({ createdAt: -1 });
        
        res.status(200).json({ 
            success: true, 
            orders 
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Export karo
module.exports = { listOrders };