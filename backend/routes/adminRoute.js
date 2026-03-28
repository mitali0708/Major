const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/adminController');

// URL: http://localhost:5000/api/admin/stats
router.get('/stats', getDashboardStats);

module.exports = router;