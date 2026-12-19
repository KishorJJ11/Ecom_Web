const mongoose = require('mongoose');

const thicknessOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    mrp: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be at least 1'],
    },
    mrp: {
      type: Number,
      min: [1, 'MRP must be at least 1'],
    },
    size: {
      type: String,
      required: [true, 'Size is required'],
      trim: true,
    },
    thicknessOptions: {
      type: [thicknessOptionSchema],
      default: [],
    },
    material: {
      type: String,
      default: '',
      trim: true,
    },
    warranty: {
      type: String,
      default: '',
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
