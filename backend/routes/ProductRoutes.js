const express = require('express');
const router = express.Router();
const Product = require('../models/Product'); // Model path check karjo (P capital ke small)
const { listProducts } = require('../controllers/productController');

// 1. GET route to fetch all products for Dashboard
// URL: http://localhost:5000/api/product/list
router.get('/list', listProducts);

// 2. POST route to add product
router.post('/add', async (req, res) => {
    try {
        const newProduct = new Product(req.body);
        const savedProduct = await newProduct.save();
        res.status(201).json({ success: true, savedProduct });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 3. Update Product
router.put('/:id', async (req, res) => {
    try {
        const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({ success: true, updated });
    } catch (err) { 
        res.status(500).json({ success: false, error: err.message }); 
    }
});

// 4. Delete Product
router.delete('/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Deleted Successfully" });
    } catch (err) { 
        res.status(500).json({ success: false, error: err.message }); 
    }
});

module.exports = router;    