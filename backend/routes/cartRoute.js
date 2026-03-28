const router = require('express').Router();
const Cart = require('../models/Cart');

// Add or Update Cart
router.post('/add', async (req, res) => {
    const { userId, product } = req.body;

    try {
        let cart = await Cart.findOne({ userId });

        if (cart) {
            // Check if product already exists
            const itemIndex = cart.items.findIndex(p => p.productId === product.productId);

            if (itemIndex > -1) {
                // Agar product hai, toh quantity +1 karo
                cart.items[itemIndex].quantity += 1;
            } else {
                // Agar nahi hai, toh array mein push karo
                cart.items.push(product);
            }
            await cart.save();
        } else {
            // Nayi cart banao agar user ki koi cart nahi hai
            cart = await Cart.create({
                userId,
                items: [product]
            });
        }
        res.status(200).json({ success: true, cartData: cart.items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

/// routes/cartRoute.js mein ye ADD/REPLACE karein

// 1. Get Cart
router.get('/:userId', async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.params.userId });
        if (!cart) {
            return res.status(200).json({ success: true, cartData: [] });
        }
        res.status(200).json({ success: true, cartData: cart.items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// 2. Remove Item (Iske bina trash icon kaam nahi karega)
router.post('/remove', async (req, res) => {
    const { userId, productId } = req.body;
    try {
        const cart = await Cart.findOne({ userId });
        if (cart) {
            cart.items = cart.items.filter(item => item.productId !== productId);
            await cart.save();
            return res.status(200).json({ success: true, cartData: cart.items });
        }
        res.status(404).json({ success: false, message: "Cart not found" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;