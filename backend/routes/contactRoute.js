const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// 1. POST: Save message (User side)
router.post('/contact', async (req, res) => {
    try {
        const newContact = new Contact(req.body);
        await newContact.save();
        res.status(201).json({ message: "Message sent!" });
    } catch (err) {
        res.status(500).json({ error: "Server Error" });
    }
});

// 2. GET: Fetch all messages (Admin side)
router.get('/all-contacts', async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ createdAt: -1 });
        res.status(200).json(contacts);
    } catch (err) {
        res.status(500).json({ error: "Fetch failed" });
    }
});

router.get('/list', async (req, res) => {
    try {
        const messages = await Contact.find().sort({ createdAt: -1 });
        res.json({ success: true, messages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// 3. DELETE: Delete message
router.delete('/delete-contact/:id', async (req, res) => {
    try {
        await Contact.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: "Delete failed" });
    }
});

module.exports = router;