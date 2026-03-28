const Product = require('../models/Product');

// Get All Products List
const listProducts = async (req, res) => {
    try {
        const products = await Product.find({});
        res.status(200).json({ success: true, products });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// Bija functions pan ahi j hova joie (Optional)
// const addProduct = ...

module.exports = { listProducts }; // 🎯 Aa line khas hovi joie