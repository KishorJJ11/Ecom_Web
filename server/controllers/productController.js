const Product = require('../models/Product');
const seedProducts = require('../utils/seedData');
const { validateProductPayload } = require('../validators');

const getProducts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.search && req.query.search.trim()) {
      const term = req.query.search.trim();
      filter.$or = [
        { name: { $regex: term, $options: 'i' } },
        { material: { $regex: term, $options: 'i' } },
        { category: { $regex: term, $options: 'i' } },
      ];
    }
    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    return next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    return res.json(product);
  } catch (err) {
    return next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const errors = validateProductPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors.join(' ') });
    }

    const images = Array.isArray(req.body.images)
      ? req.body.images.map((u) => String(u).trim()).filter(Boolean)
      : [];
    const price = Number(req.body.price);
    const mrp = req.body.mrp ? Math.max(Number(req.body.mrp), price) : price;

    const product = await Product.create({
      name: req.body.name.trim(),
      price,
      mrp,
      size: req.body.size.trim(),
      thicknessOptions: Array.isArray(req.body.thicknessOptions) ? req.body.thicknessOptions : [],
      material: (req.body.material || '').trim(),
      warranty: (req.body.warranty || '').trim(),
      images,
      image: images[0] || '',
      description: (req.body.description || '').trim(),
      category: (req.body.category || 'General').trim(),
    });

    return res.status(201).json({ message: 'Product added.', product });
  } catch (err) {
    return next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const errors = validateProductPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors.join(' ') });
    }

    const images = Array.isArray(req.body.images)
      ? req.body.images.map((u) => String(u).trim()).filter(Boolean)
      : [];
    const price = Number(req.body.price);
    const mrp = req.body.mrp ? Math.max(Number(req.body.mrp), price) : price;

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name.trim(),
        price,
        mrp,
        size: req.body.size.trim(),
        thicknessOptions: Array.isArray(req.body.thicknessOptions) ? req.body.thicknessOptions : [],
        material: (req.body.material || '').trim(),
        warranty: (req.body.warranty || '').trim(),
        images,
        image: images[0] || '',
        description: (req.body.description || '').trim(),
        category: (req.body.category || 'General').trim(),
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    return res.json({ message: 'Product updated.', product: updated });
  } catch (err) {
    return next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    return res.json({ message: 'Product deleted.' });
  } catch (err) {
    return next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { categoryName } = req.body;
    if (!categoryName || typeof categoryName !== 'string') {
      return res.status(400).json({ message: 'Category name is required.' });
    }
    if (categoryName.trim() === 'General') {
      return res.status(400).json({ message: "Cannot delete 'General' category." });
    }

    await Product.updateMany({ category: categoryName.trim() }, { $set: { category: 'General' } });
    return res.json({ message: `Category '${categoryName.trim()}' deleted. Products moved to General.` });
  } catch (err) {
    return next(err);
  }
};

const seedDefaultProducts = async (_req, res, next) => {
  try {
    const count = await Product.countDocuments();
    if (count > 0) {
      return res.json({ message: 'Skipped (products already exist).', count });
    }
    await Product.insertMany(seedProducts);
    return res.status(201).json({ message: 'Seeded default products.', count: seedProducts.length });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteCategory,
  seedDefaultProducts,
};
