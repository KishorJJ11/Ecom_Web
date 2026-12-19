const express = require('express');
const {
  createOrder,
  getAllOrders,
  getMyOrders,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/orders', protect, createOrder);
router.get('/orders', protect, adminOnly, getAllOrders);
router.get('/myorders', protect, getMyOrders);
router.put('/orders/:id/status', protect, adminOnly, updateOrderStatus);
router.put('/orders/:id/cancel', protect, cancelOrder);

module.exports = router;
