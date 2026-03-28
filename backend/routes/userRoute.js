const express = require('express');
const userRouter = express.Router();
const { getUserList, loginUser } = require('../controllers/userController');

// Public Route
userRouter.post('/login', loginUser);

// Admin/Protected Route (Jya thi AdminHome data fetch kare che)
userRouter.get('/list', getUserList); 

module.exports = userRouter;