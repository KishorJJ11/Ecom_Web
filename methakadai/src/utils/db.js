// Mock Database using LocalStorage to replace the backend
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const getInitialProducts = () => [
  {
    _id: "prod_1",
    name: "Orthopedic Memory Foam Mattress",
    price: 10500,
    mrp: 18000,
    size: "Queen (78x60)",
    material: "Memory Foam & HR Foam",
    warranty: "10 Years",
    images: [
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800",
        "https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800",
        "https://images.unsplash.com/photo-1522771731478-44bf104a8dc2?q=80&w=800",
        "https://images.unsplash.com/photo-1629905925292-12f5a6dc6045?q=80&w=800",
        "https://images.unsplash.com/photo-1505693314120-0d443867891c?q=80&w=800"
    ],
    description: "Experience pain-free sleep with our advanced Orthopedic Memory Foam Mattress. It adapts to your body shape and provides perfect spinal alignment.",
    category: "Orthopedic",
    thicknessOptions: [
      { name: "5 inch", mrp: 18000, price: 10500 },
      { name: "6 inch", mrp: 21000, price: 12500 },
      { name: "8 inch", mrp: 25000, price: 15500 }
    ]
  },
  {
    _id: "prod_2",
    name: "Luxury Pocket Spring Mattress",
    price: 14500,
    mrp: 24000,
    size: "King (78x72)",
    material: "Pocket Spring & PU Foam",
    warranty: "8 Years",
    images: [
        "https://images.unsplash.com/photo-1631679706909-1844bbd07221?q=80&w=800",
        "https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=800",
        "https://images.unsplash.com/photo-1505693314120-0d443867891c?q=80&w=800",
        "https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800"
    ],
    description: "Zero partner disturbance with individual pocket springs. Offers a bouncy, luxurious hotel-like feel for a perfect night's sleep.",
    category: "Spring",
    thicknessOptions: [
      { name: "8 inch", mrp: 24000, price: 14500 },
      { name: "10 inch", mrp: 28000, price: 17500 }
    ]
  },
  {
    _id: "prod_3",
    name: "Dual Comfort Reversible Mattress",
    price: 6500,
    mrp: 12000,
    size: "Single (72x36)",
    material: "HR Foam & Soft Foam",
    warranty: "5 Years",
    images: [
        "https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800",
        "https://images.unsplash.com/photo-1629905925292-12f5a6dc6045?q=80&w=800",
        "https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?q=80&w=800"
    ],
    description: "Two sides, two feels. One side offers firm support while the other provides cloud-like softness.",
    category: "Foam",
    thicknessOptions: [
      { name: "4 inch", mrp: 12000, price: 6500 },
      { name: "5 inch", mrp: 14000, price: 7500 }
    ]
  },
  {
    _id: "prod_4",
    name: "Natural Coir Mattress",
    price: 8000,
    mrp: 14000,
    size: "Double (72x48)",
    material: "Rubberized Coir & PU Foam",
    warranty: "5 Years",
    images: [
        "https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?q=80&w=800",
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800",
        "https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=800"
    ],
    description: "Traditional back support combined with modern comfort. Breathable coir helps keep the mattress cool.",
    category: "Coir",
    thicknessOptions: [
      { name: "4 inch", mrp: 14000, price: 8000 },
      { name: "5 inch", mrp: 16000, price: 9500 }
    ]
  },
  {
    _id: "prod_5",
    name: "100% Pure Latex Mattress",
    price: 22000,
    mrp: 35000,
    size: "King (78x72)",
    material: "Natural Latex",
    warranty: "15 Years",
    images: [
        "https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=800",
        "https://images.unsplash.com/photo-1505693314120-0d443867891c?q=80&w=800",
        "https://images.unsplash.com/photo-1582582621959-48d27397dc69?q=80&w=800"
    ],
    description: "Eco-friendly, naturally cooling, and incredibly durable. Experience the ultimate luxury of pure natural latex.",
    category: "Latex",
    thicknessOptions: [
      { name: "6 inch", mrp: 35000, price: 22000 },
      { name: "8 inch", mrp: 45000, price: 28000 }
    ]
  },
  {
    _id: "prod_6",
    name: "Cloud Soft Memory Foam Pillow",
    price: 999,
    mrp: 2000,
    size: "Standard",
    material: "Memory Foam",
    warranty: "1 Year",
    images: [
        "https://images.unsplash.com/photo-1584824486516-0555a07fc511?q=80&w=800",
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800"
    ],
    description: "Ergonomically designed neck support pillow for a pain-free morning.",
    category: "Accessories",
    thicknessOptions: []
  }
];

// PRODUCTS
export const getProducts = async () => {
  await delay(200);
  const stored = localStorage.getItem('metha_products_v3');
  if (stored) return JSON.parse(stored);
  localStorage.setItem('metha_products_v3', JSON.stringify(getInitialProducts()));
  return getInitialProducts();
};

export const getProduct = async (id) => {
  const products = await getProducts();
  const product = products.find(p => p._id === id);
  if (!product) throw new Error("Not found");
  return product;
};

export const addProduct = async (productData) => {
  const products = await getProducts();
  const newProduct = { ...productData, _id: "prod_" + Date.now() };
  products.push(newProduct);
  localStorage.setItem('metha_products_v3', JSON.stringify(products));
  return newProduct;
};

export const updateProduct = async (id, productData) => {
  let products = await getProducts();
  products = products.map(p => p._id === id ? { ...p, ...productData } : p);
  localStorage.setItem('metha_products_v3', JSON.stringify(products));
  return productData;
};

export const deleteProduct = async (id) => {
  let products = await getProducts();
  products = products.filter(p => p._id !== id);
  localStorage.setItem('metha_products_v3', JSON.stringify(products));
};

// CATEGORIES
export const deleteCategory = async (categoryName) => {
  let products = await getProducts();
  products = products.map(p => p.category === categoryName ? { ...p, category: "General" } : p);
  localStorage.setItem('metha_products_v3', JSON.stringify(products));
};

// ORDERS
export const getOrders = async () => {
  const stored = localStorage.getItem('metha_orders');
  return stored ? JSON.parse(stored) : [];
};

export const getUserOrders = async (username) => {
  const orders = await getOrders();
  return orders.filter(o => o.username === username);
};

export const addOrder = async (orderData) => {
  const orders = await getOrders();
  const newOrder = { ...orderData, _id: "ord_" + Date.now(), status: "Ordered", orderDate: new Date().toISOString() };
  orders.push(newOrder);
  localStorage.setItem('metha_orders', JSON.stringify(orders));
  return newOrder;
};

export const updateOrderStatus = async (id, status) => {
  let orders = await getOrders();
  orders = orders.map(o => o._id === id ? { ...o, status } : o);
  localStorage.setItem('metha_orders', JSON.stringify(orders));
};

// USERS & AUTH (Mock)
export const getUsers = async () => {
  const stored = localStorage.getItem('metha_users');
  return stored ? JSON.parse(stored) : [];
};

export const getUser = async (username) => {
  const users = await getUsers();
  return users.find(u => u.username === username);
};

export const login = async (email, password) => {
  const users = await getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) throw new Error("Invalid credentials");
  return user;
};

export const signup = async (username, email, password) => {
  const users = await getUsers();
  if (users.find(u => u.email === email || u.username === username)) {
    throw new Error("User already exists");
  }
  const newUser = { username, email, password, profilePic: null, address: '', phone: '' };
  users.push(newUser);
  localStorage.setItem('metha_users', JSON.stringify(users));
  return newUser;
};

export const updateUser = async (username, data) => {
  let users = await getUsers();
  users = users.map(u => u.username === username ? { ...u, ...data } : u);
  localStorage.setItem('metha_users', JSON.stringify(users));
};
