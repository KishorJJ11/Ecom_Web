const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    name: { type: String, required: true, trim: true },
    size: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    images: { type: [String], default: [] },
    image: { type: String, default: '' },
    selectedThickness: {
      name: String,
      mrp: Number,
      price: Number,
    },
  },
  { _id: false }
);

const ALLOWED_ORDER_STATUSES = ['Ordered', 'Shipped', 'Delivered', 'Cancelled'];

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      index: true,
    },
    address: {
      type: String,
      required: [true, 'Delivery address is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'UPI'],
      default: 'COD',
    },
    transactionId: {
      type: String,
      default: 'COD-Order',
      trim: true,
    },
    cartItems: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'Order must contain at least one item',
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [1, 'Total amount must be greater than 0'],
    },
    status: {
      type: String,
      enum: ALLOWED_ORDER_STATUSES,
      default: 'Ordered',
    },
    orderDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
Order.ALLOWED_STATUSES = ALLOWED_ORDER_STATUSES;

module.exports = Order;
