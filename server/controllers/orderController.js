const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { sendTelegramOrderAlert } = require('../config/mailer');
const { validateOrderPayload } = require('../validators');

const resolveVerifiedItemsAndTotal = async (cartItems) => {
  const verifiedItems = [];
  let serverTotal = 0;

  for (const item of cartItems) {
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      const err = new Error('Each cart item must have a valid positive quantity.');
      err.statusCode = 400;
      throw err;
    }

    const productId = item.productId || item._id;
    let dbProduct = null;
    if (productId && mongoose.isValidObjectId(productId)) {
      dbProduct = await Product.findById(productId).lean();
    }

    if (!dbProduct) {
      const err = new Error(`Product "${item.name || productId}" is no longer available.`);
      err.statusCode = 400;
      throw err;
    }

    let unitPrice = dbProduct.price;
    let selectedThickness = undefined;
    if (item.selectedThickness && item.selectedThickness.name && Array.isArray(dbProduct.thicknessOptions)) {
      const match = dbProduct.thicknessOptions.find((opt) => opt.name === item.selectedThickness.name);
      if (match) {
        unitPrice = match.price;
        selectedThickness = { name: match.name, mrp: match.mrp, price: match.price };
      }
    }

    serverTotal += unitPrice * quantity;
    verifiedItems.push({
      productId: dbProduct._id,
      name: dbProduct.name,
      size: dbProduct.size,
      price: unitPrice,
      quantity,
      images: dbProduct.images || [],
      image: dbProduct.image || (dbProduct.images && dbProduct.images[0]) || '',
      selectedThickness,
    });
  }

  return { verifiedItems, serverTotal };
};

const createOrder = async (req, res, next) => {
  try {
    const errors = validateOrderPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors.join(' ') });
    }

    const { verifiedItems, serverTotal } = await resolveVerifiedItemsAndTotal(req.body.cartItems);

    const order = await Order.create({
      user: req.user._id,
      username: req.user.username,
      name: req.body.name.trim(),
      phone: req.body.phone.trim(),
      address: req.body.address.trim(),
      paymentMethod: req.body.paymentMethod,
      transactionId:
        req.body.paymentMethod === 'UPI' ? String(req.body.transactionId).trim() : 'COD-Order',
      cartItems: verifiedItems,
      totalAmount: serverTotal,
      status: 'Ordered',
    });

    // Optional server-side notification (never blocks order creation)
    sendTelegramOrderAlert(order).catch(() => {});

    return res.status(201).json({ message: 'Order placed successfully.', order });
  } catch (err) {
    return next(err);
  }
};

const getAllOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ orderDate: -1 }).lean();
    return res.json(orders);
  } catch (err) {
    return next(err);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { username: req.user.username }],
    })
      .sort({ orderDate: -1 })
      .lean();
    return res.json(orders);
  } catch (err) {
    return next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!Order.ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${Order.ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    return res.json({ message: 'Order status updated.', order });
  } catch (err) {
    return next(err);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const isOwner =
      (order.user && order.user.toString() === req.user._id.toString()) ||
      order.username === req.user.username;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to cancel this order.' });
    }

    if (order.status !== 'Ordered') {
      return res.status(400).json({ message: `Cannot cancel an order that is already ${order.status}.` });
    }

    order.status = 'Cancelled';
    await order.save();
    return res.json({ message: 'Order cancelled.', order });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getMyOrders,
  updateOrderStatus,
  cancelOrder,
};
