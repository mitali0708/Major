const express = require('express');
const router = express.Router();
const Review = require('../models/Review'); // Model import karyu

// 1. POST: Navo review save karva mate (User side)
router.post('/reviews', async (req, res) => {
    try {
        const { name, text, rating } = req.body;

        // Basic Validation
        if (!name || !text) {
            return res.status(400).json({ message: "Please fill all fields" });
        }

        const newReview = new Review({
            name,
            text,
            rating
        });

        await newReview.save();
        res.status(201).json({ message: "Review Saved Successfully!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server Error: Failed to save review" });
    }
});

// 2. GET: Badha reviews fetch karva mate (Admin & Frontend slider mate)
router.get('/all-reviews', async (req, res) => {
    try {
        // .sort({ createdAt: -1 }) mathi latest reviews pehla aavse
        const reviews = await Review.find().sort({ createdAt: -1 });
        res.status(200).json(reviews);
    } catch (err) {
        res.status(500).json({ error: "Data fetch karva ma bhul thai!" });
    }
});

// 3. DELETE: Review delete karva mate (Admin Panel mate)
router.delete('/delete-review/:id', async (req, res) => {
    try {
        await Review.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Review deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: "Delete fail thayu" });
    }
});

// Hamesha file ni last line ma export rakhvu
module.exports = router;