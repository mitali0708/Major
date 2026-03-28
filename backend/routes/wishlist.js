const router = require('express').Router();
const Wishlist = require('../models/Wishlist');

// Toggle Wishlist (Add if not exists, remove if exists)
router.post('/toggle', async (req, res) => {
    const { userId, product } = req.body;
    try {
        let wishlist = await Wishlist.findOne({ userId });
        
        if (!wishlist) {
            wishlist = new Wishlist({ userId, products: [product] });
        } else {
            const index = wishlist.products.findIndex(p => p.productId === product.productId);
            if (index > -1) {
                wishlist.products.splice(index, 1); // Remove from DB
            } else {
                wishlist.products.push(product); // Add to DB
            }
        }
        await wishlist.save();
        res.json({ success: true, products: wishlist.products });
    } catch (err) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
});

// Get User's Wishlist
router.get('/:userId', async (req, res) => {
    try {
        const wishlist = await Wishlist.findOne({ userId: req.params.userId });
        res.json({ success: true, products: wishlist ? wishlist.products : [] });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

module.exports = router;