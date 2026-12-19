const seedProducts = [
  {
    name: 'Orthopedic Memory Foam Mattress',
    price: 10500,
    mrp: 18000,
    size: 'Queen (78x60)',
    material: 'Memory Foam & HR Foam',
    warranty: '10 Years',
    images: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800',
      'https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800',
      'https://images.unsplash.com/photo-1522771731478-44bf104a8dc2?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800',
    description:
      'Doctor-recommended medium-firm orthopedic mattress engineered with high-density rebonded HR foam and adaptive memory foam top layer for optimal spinal alignment and back pain relief.',
    category: 'Orthopedic',
    thicknessOptions: [
      { name: '5 inch', mrp: 18000, price: 10500 },
      { name: '6 inch', mrp: 21000, price: 12500 },
      { name: '8 inch', mrp: 25000, price: 15500 },
    ],
  },
  {
    name: 'SpineGuard Pro Ortho Plus Mattress',
    price: 13999,
    mrp: 22999,
    size: 'King (78x72)',
    material: 'Cooling Gel Memory Foam & Rebonded Foam',
    warranty: '12 Years',
    images: [
      'https://images.unsplash.com/photo-1505693314120-0d443867891c?q=80&w=800',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1505693314120-0d443867891c?q=80&w=800',
    description:
      'Built specifically for Indian summers with cooling gel-infused memory foam and firm edge support for zero sagging over years of daily use.',
    category: 'Orthopedic',
    thicknessOptions: [
      { name: '6 inch', mrp: 22999, price: 13999 },
      { name: '8 inch', mrp: 27999, price: 16999 },
      { name: '10 inch', mrp: 32999, price: 20499 },
    ],
  },
  {
    name: 'Luxury Pocket Spring Mattress',
    price: 14500,
    mrp: 24000,
    size: 'King (78x72)',
    material: 'Pocket Spring & PU Foam',
    warranty: '8 Years',
    images: [
      'https://images.unsplash.com/photo-1631679706909-1844bbd07221?q=80&w=800',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=800',
      'https://images.unsplash.com/photo-1505693314120-0d443867891c?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1631679706909-1844bbd07221?q=80&w=800',
    description:
      'Zero partner disturbance with individually wrapped pocket springs. Offers a bouncy, luxurious 5-star hotel feel with breathable knitted cotton cover.',
    category: 'Spring',
    thicknessOptions: [
      { name: '8 inch', mrp: 24000, price: 14500 },
      { name: '10 inch', mrp: 28000, price: 17500 },
    ],
  },
  {
    name: 'Royal Bonnell Euro-Top Spring Mattress',
    price: 11200,
    mrp: 19500,
    size: 'Queen (78x60)',
    material: 'Bonnell Spring & Plush Euro-Top Foam',
    warranty: '7 Years',
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=800',
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=800',
    description:
      'Classic tempered Bonnell steel springs topped with a plush Euro-top quilted layer for resilient bounce and airy sleeping comfort.',
    category: 'Spring',
    thicknessOptions: [
      { name: '6 inch', mrp: 19500, price: 11200 },
      { name: '8 inch', mrp: 22900, price: 13400 },
    ],
  },
  {
    name: 'Dual Comfort Reversible Mattress',
    price: 6500,
    mrp: 12000,
    size: 'Single (72x36)',
    material: 'HR Foam & Soft Foam',
    warranty: '5 Years',
    images: [
      'https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800',
      'https://images.unsplash.com/photo-1629905925292-12f5a6dc6045?q=80&w=800',
      'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800',
    description:
      'Two sides, two feels. Flip between medium-firm orthopedic support and cloud-soft comfort — ideal for hostels, guest rooms, and growing teens.',
    category: 'Foam',
    thicknessOptions: [
      { name: '4 inch', mrp: 12000, price: 6500 },
      { name: '5 inch', mrp: 14000, price: 7500 },
      { name: '6 inch', mrp: 16500, price: 8900 },
    ],
  },
  {
    name: 'CloudRest High-Resilience Foam Mattress',
    price: 8999,
    mrp: 14999,
    size: 'Double (72x48)',
    material: 'High-Resilience (HR) Foam',
    warranty: '6 Years',
    images: [
      'https://images.unsplash.com/photo-1522771731478-44bf104a8dc2?q=80&w=800',
      'https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1522771731478-44bf104a8dc2?q=80&w=800',
    description:
      'Lightweight, responsive HR foam mattress with anti-microbial breathable fabric cover. Easy to move, rotate, and maintain.',
    category: 'Foam',
    thicknessOptions: [
      { name: '5 inch', mrp: 14999, price: 8999 },
      { name: '6 inch', mrp: 17500, price: 10500 },
    ],
  },
  {
    name: 'Natural Coir Mattress',
    price: 8000,
    mrp: 14000,
    size: 'Double (72x48)',
    material: 'Rubberized Coir & PU Foam',
    warranty: '5 Years',
    images: [
      'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?q=80&w=800',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?q=80&w=800',
    description:
      'Traditional firm back support combined with modern cushioning. Naturally ventilated coconut coir core keeps you cool in humid climates.',
    category: 'Coir',
    thicknessOptions: [
      { name: '4 inch', mrp: 14000, price: 8000 },
      { name: '5 inch', mrp: 16000, price: 9500 },
    ],
  },
  {
    name: '100% Pure Latex Mattress',
    price: 22000,
    mrp: 35000,
    size: 'King (78x72)',
    material: 'Natural Pinhole Latex',
    warranty: '15 Years',
    images: [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=800',
      'https://images.unsplash.com/photo-1505693314120-0d443867891c?q=80&w=800',
      'https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=800',
    description:
      'Eco-friendly, hypoallergenic, naturally cooling, and built to last over a decade. Organic cotton cover with pinhole airflow architecture.',
    category: 'Latex',
    thicknessOptions: [
      { name: '6 inch', mrp: 35000, price: 22000 },
      { name: '8 inch', mrp: 45000, price: 28000 },
    ],
  },
  {
    name: 'AeroHybrid Latex & Pocket Spring Mattress',
    price: 18999,
    mrp: 31000,
    size: 'Queen (78x60)',
    material: 'Natural Latex & 7-Zone Pocket Springs',
    warranty: '12 Years',
    images: [
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?q=80&w=800',
      'https://images.unsplash.com/photo-1631679706909-1844bbd07221?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?q=80&w=800',
    description:
      'Best of both worlds: cooling natural latex comfort layer paired with 7-zone zoned pocket springs for targeted shoulder, hip, and lumbar support.',
    category: 'Hybrid',
    thicknessOptions: [
      { name: '8 inch', mrp: 31000, price: 18999 },
      { name: '10 inch', mrp: 36500, price: 22499 },
    ],
  },
  {
    name: 'Cloud Soft Memory Foam Pillow (Set of 2)',
    price: 1499,
    mrp: 2999,
    size: 'Standard (27x17)',
    material: 'Shredded Memory Foam & Bamboo Cover',
    warranty: '1 Year',
    images: [
      'https://images.unsplash.com/photo-1584824486516-0555a07fc511?q=80&w=800',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1584824486516-0555a07fc511?q=80&w=800',
    description:
      'Ergonomic neck-contour pillows with removable washable bamboo-blend outer cover for cool, pressure-free mornings.',
    category: 'Accessories',
    thicknessOptions: [],
  },
  {
    name: 'Waterproof Cotton Mattress Protector',
    price: 1199,
    mrp: 2199,
    size: 'Queen (78x60)',
    material: 'Terry Cotton & Breathable TPU Membrane',
    warranty: '2 Years',
    images: [
      'https://images.unsplash.com/photo-1629905925292-12f5a6dc6045?q=80&w=800',
      'https://images.unsplash.com/photo-1522771731478-44bf104a8dc2?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1629905925292-12f5a6dc6045?q=80&w=800',
    description:
      'Silent, breathable, fitted waterproof mattress protector that shields against spills, dust mites, and sweat without trapping heat.',
    category: 'Accessories',
    thicknessOptions: [
      { name: 'Single', mrp: 1599, price: 899 },
      { name: 'Queen', mrp: 2199, price: 1199 },
      { name: 'King', mrp: 2499, price: 1399 },
    ],
  },
  {
    name: 'Foldable Floor Lounger Mattress',
    price: 3499,
    mrp: 5999,
    size: 'Single Tri-Fold (72x36)',
    material: 'Medium-Density PU Foam',
    warranty: '3 Years',
    images: [
      'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?q=80&w=800',
      'https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800',
    ],
    image: 'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?q=80&w=800',
    description:
      'Compact tri-fold mattress with carry strap — perfect for surprise guests, travel, yoga, and everyday floor lounging.',
    category: 'Foam',
    thicknessOptions: [
      { name: '3 inch', mrp: 5999, price: 3499 },
      { name: '4 inch', mrp: 6999, price: 4299 },
    ],
  },
];

module.exports = seedProducts;
