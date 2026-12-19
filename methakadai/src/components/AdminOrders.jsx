import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import * as api from '../api/client';
import '../Styles/AdminOrders.css';

const EMPTY_PRODUCT = {
  name: '',
  price: '',
  mrp: '',
  size: '',
  thicknessInput: '',
  material: '',
  warranty: '',
  images: '',
  description: '',
  category: '',
};

const AdminOrders = ({ currentUserRole }) => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT);
  const [loading, setLoading] = useState(false);

  const isAdmin = currentUserRole === 'admin';

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.getOrders();
      setOrders(Array.isArray(res) ? res : []);
    } catch (err) {
      toast.error(api.getErrorMessage(err, 'Failed to fetch orders.'));
      setOrders([]);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await api.getProducts();
      setProducts(Array.isArray(res) ? res : []);
    } catch (err) {
      toast.error(api.getErrorMessage(err, 'Failed to fetch products.'));
      setProducts([]);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    fetchOrders();
    fetchProducts();
  }, [isAdmin, fetchOrders, fetchProducts]);

  if (!isAdmin) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>Admin Access Required</h2>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          Please log in with an administrator account to access this dashboard.
        </p>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '10px 20px',
            background: '#111',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          Back Home
        </button>
      </div>
    );
  }

  const existingCategories = Array.isArray(products)
    ? [...new Set(products.map((p) => p.category || 'General'))]
    : [];

  const handleChange = (e) => {
    setNewProduct({ ...newProduct, [e.target.name]: e.target.value });
  };

  const deleteCategory = async (categoryName) => {
    if (categoryName === 'General') return toast.error("Cannot delete 'General'.");
    if (!window.confirm(`Delete '${categoryName}'?`)) return;
    try {
      await api.deleteCategory(categoryName);
      toast.success('Category deleted');
      fetchProducts();
    } catch (error) {
      toast.error(api.getErrorMessage(error, 'Failed to delete category'));
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.deleteProduct(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) {
      toast.error(api.getErrorMessage(err, 'Failed to delete product'));
    }
  };

  const handleEdit = (product) => {
    setEditId(product._id);
    const imagesString = product.images ? product.images.join(', ') : '';
    const thkString =
      product.thicknessOptions && product.thicknessOptions.length > 0
        ? product.thicknessOptions.map((t) => `${t.name}:${t.mrp}:${t.price}`).join(', ')
        : '';

    setNewProduct({
      name: product.name,
      price: product.price,
      mrp: product.mrp || product.price,
      size: product.size,
      thicknessInput: thkString,
      material: product.material || '',
      warranty: product.warranty || '',
      images: imagesString,
      description: product.description || '',
      category: product.category || 'General',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditId(null);
    setNewProduct(EMPTY_PRODUCT);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const imageArray = newProduct.images
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean);

    const thicknessOptions = newProduct.thicknessInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => {
        const parts = t.split(':').map((p) => p.trim());
        if (parts.length === 3 && parts[0] && Number(parts[1]) > 0 && Number(parts[2]) > 0) {
          return { name: parts[0], mrp: Number(parts[1]), price: Number(parts[2]) };
        }
        if (parts.length === 2 && parts[0] && Number(parts[1]) > 0) {
          return { name: parts[0], mrp: Number(parts[1]), price: Number(parts[1]) };
        }
        return null;
      })
      .filter(Boolean);

    const submitPrice = Number(newProduct.price);
    const rawMrp = Number(newProduct.mrp);
    const submitMrp = !rawMrp || rawMrp < submitPrice ? submitPrice : rawMrp;

    const productToSend = {
      name: newProduct.name.trim(),
      price: submitPrice,
      mrp: submitMrp,
      size: newProduct.size.trim(),
      thicknessOptions,
      material: newProduct.material.trim(),
      warranty: newProduct.warranty.trim(),
      images: imageArray,
      description: newProduct.description.trim(),
      category: newProduct.category.trim() || 'General',
    };

    try {
      if (editId) {
        await api.updateProduct(editId, productToSend);
        toast.success('Product updated');
        setEditId(null);
      } else {
        await api.addProduct(productToSend);
        toast.success('Product added');
      }
      setNewProduct(EMPTY_PRODUCT);
      fetchProducts();
    } catch (error) {
      toast.error(api.getErrorMessage(error, 'Failed to save product'));
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.updateOrderStatus(id, status);
      toast.success('Order status updated');
      fetchOrders();
    } catch (err) {
      toast.error(api.getErrorMessage(err, 'Failed to update status'));
    }
  };

  return (
    <div className="admin-container" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Admin Dashboard</h1>

      <div
        className="add-product-section"
        style={{
          background: '#f9f9f9',
          padding: '20px',
          borderRadius: '10px',
          marginBottom: '40px',
          border: editId ? '2px solid #ffc107' : '1px solid #ddd',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <h2>{editId ? 'Edit Product' : 'Add New Product'}</h2>
          {editId && <button onClick={cancelEdit}>Cancel</button>}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div style={{ gridColumn: 'span 2', background: '#e9ecef', padding: '10px', borderRadius: '5px' }}>
            <label>Product Category:</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <select
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                value=""
                style={{ padding: '10px', flex: 1 }}
              >
                <option value="" disabled>
                  -- Select Existing --
                </option>
                {existingCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                name="category"
                placeholder="Type Category Name"
                value={newProduct.category}
                onChange={handleChange}
                required
                style={{ padding: '10px', flex: 1.5 }}
              />
            </div>
          </div>

          <input
            name="name"
            placeholder="Product Name"
            value={newProduct.name}
            onChange={handleChange}
            required
            style={{ padding: '10px' }}
          />

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '12px', fontWeight: 'bold' }}>Base MRP</label>
              <input
                name="mrp"
                type="number"
                min="1"
                placeholder="MRP"
                value={newProduct.mrp}
                onChange={handleChange}
                required
                style={{ padding: '10px', width: '100%' }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '12px', fontWeight: 'bold' }}>Base Price</label>
              <input
                name="price"
                type="number"
                min="1"
                placeholder="Price"
                value={newProduct.price}
                onChange={handleChange}
                required
                style={{ padding: '10px', width: '100%' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              name="size"
              placeholder="Size (e.g. King)"
              value={newProduct.size}
              onChange={handleChange}
              required
              style={{ padding: '10px', flex: 1 }}
            />
            <div style={{ flex: 1.5 }}>
              <input
                name="thicknessInput"
                placeholder='Format: "4 inch:15000:12000"'
                value={newProduct.thicknessInput}
                onChange={handleChange}
                style={{ padding: '10px', width: '100%', border: '1px solid #007bff' }}
              />
              <small style={{ fontSize: '10px', color: '#555' }}>
                Format: <b>Name : MRP : Price</b> (Comma separated)
              </small>
            </div>
          </div>

          <input
            name="material"
            placeholder="Material"
            value={newProduct.material}
            onChange={handleChange}
            required
            style={{ padding: '10px' }}
          />
          <input
            name="warranty"
            placeholder="Warranty"
            value={newProduct.warranty}
            onChange={handleChange}
            required
            style={{ padding: '10px' }}
          />
          <input
            name="images"
            placeholder="Image URLs (comma separated)"
            value={newProduct.images}
            onChange={handleChange}
            required
            style={{ padding: '10px' }}
          />
          <textarea
            name="description"
            placeholder="Description"
            value={newProduct.description}
            onChange={handleChange}
            style={{ gridColumn: 'span 2', padding: '10px', height: '80px' }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              gridColumn: 'span 2',
              padding: '15px',
              background: editId ? '#ffc107' : '#28a745',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {loading ? 'Processing...' : editId ? 'Update Product' : 'Add Product'}
          </button>
        </form>
      </div>

      <div className="category-manager" style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd' }}>
        <h3>Manage Categories</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {existingCategories.map((cat) => (
            <div
              key={cat}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#e3f2fd',
                padding: '5px 15px',
                borderRadius: '20px',
              }}
            >
              <span>{cat}</span>
              {cat !== 'General' && (
                <button
                  onClick={() => deleteCategory(cat)}
                  style={{ color: 'red', border: 'none', cursor: 'pointer', background: 'transparent' }}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="product-list" style={{ marginBottom: '40px' }}>
        <h2>Available Products ({products.length})</h2>
        <div style={{ display: 'flex', gap: '15px', overflowX: 'auto', padding: '10px' }}>
          {Array.isArray(products) && products.length > 0 ? (
            products.map((p) => (
              <div
                key={p._id}
                style={{
                  border: '1px solid #ddd',
                  padding: '15px',
                  minWidth: '220px',
                  borderRadius: '8px',
                  background: 'white',
                }}
              >
                <span
                  style={{
                    background: '#6c757d',
                    color: 'white',
                    fontSize: '10px',
                    padding: '3px 8px',
                    borderRadius: '10px',
                  }}
                >
                  {p.category || 'General'}
                </span>
                <img
                  src={(p.images && p.images[0]) || p.image || 'https://placehold.co/400'}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://placehold.co/400';
                  }}
                  alt={p.name}
                  style={{ width: '100%', height: '140px', objectFit: 'cover', marginTop: '5px' }}
                />
                <p style={{ fontSize: '16px', margin: '5px 0' }}>
                  <strong>{p.name}</strong>
                </p>

                <div style={{ fontSize: '12px', color: '#555', marginBottom: '5px' }}>
                  Variants: {p.thicknessOptions?.length || 0}
                </div>

                <div style={{ marginBottom: '10px' }}>
                  <span style={{ fontWeight: 'bold' }}>Starts @ ₹{Number(p.price).toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => handleEdit(p)}
                    style={{ flex: 1, padding: '5px', background: '#ffc107', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteProduct(p._id)}
                    style={{
                      flex: 1,
                      padding: '5px',
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p>No products available.</p>
          )}
        </div>
      </div>

      <div className="orders-section">
        <h2>Recent Orders</h2>
        {!Array.isArray(orders) || orders.length === 0 ? (
          <p style={{ color: '#666' }}>No orders found.</p>
        ) : (
          <div className="table-responsive">
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginTop: '15px',
                background: 'white',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              }}
            >
              <thead>
                <tr style={{ background: '#343a40', color: 'white' }}>
                  <th style={{ padding: '12px' }}>Order ID</th>
                  <th style={{ padding: '12px' }}>Customer</th>
                  <th style={{ padding: '12px' }}>Items</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Amount</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>#{String(order._id).slice(-6).toUpperCase()}</td>
                    <td style={{ padding: '12px' }}>{order.name}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>{order.cartItems.length}</td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      ₹{Number(order.totalAmount).toLocaleString()}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <span
                        style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: 'white',
                          background:
                            order.status === 'Delivered'
                              ? '#28a745'
                              : order.status === 'Cancelled'
                                ? '#dc3545'
                                : order.status === 'Shipped'
                                  ? '#17a2b8'
                                  : '#ffc107',
                        }}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
                      <select
                        onChange={(e) => updateStatus(order._id, e.target.value)}
                        value={order.status}
                        style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ced4da' }}
                      >
                        <option value="Ordered">Ordered</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        style={{
                          background: '#007bff',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '14px',
                        }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: 'white',
              padding: '25px',
              borderRadius: '8px',
              width: '90%',
              maxWidth: '500px',
              maxHeight: '85vh',
              overflowY: 'auto',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setSelectedOrder(null)}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: 'transparent',
                color: '#666',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
              }}
            >
              &times;
            </button>
            <h2 style={{ borderBottom: '1px solid #eee', paddingBottom: '15px' }}>Order Details</h2>

            <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
              <p>
                <strong>Order ID:</strong> #{String(selectedOrder._id).toUpperCase()}
              </p>
              <p>
                <strong>Customer:</strong> {selectedOrder.name}
              </p>
              <p>
                <strong>Phone:</strong> {selectedOrder.phone}
              </p>
              <p>
                <strong>Address:</strong> {selectedOrder.address}
              </p>
              <p>
                <strong>Payment:</strong> {selectedOrder.paymentMethod} ({selectedOrder.transactionId})
              </p>
            </div>

            <h3 style={{ marginTop: '20px', background: '#f8f9fa', padding: '10px' }}>Items</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
              {selectedOrder.cartItems.map((item, index) => (
                <div
                  key={index}
                  style={{ display: 'flex', gap: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}
                >
                  <img
                    src={
                      item.images && item.images.length > 0
                        ? item.images[0]
                        : item.image || 'https://placehold.co/70'
                    }
                    alt={item.name}
                    style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 'bold', margin: 0 }}>{item.name}</p>
                    <p style={{ margin: 0, fontSize: '13px' }}>
                      Size: {item.size} | Qty: {item.quantity}
                    </p>
                    {item.selectedThickness && (
                      <p style={{ margin: 0, fontSize: '13px', color: '#d63031', fontWeight: 'bold' }}>
                        Var: {item.selectedThickness.name} (₹{Number(item.selectedThickness.price).toLocaleString()})
                      </p>
                    )}
                  </div>
                  <p style={{ fontWeight: 'bold' }}>₹{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '20px', textAlign: 'right', paddingTop: '15px', borderTop: '2px solid #eee' }}>
              <h3>
                Total: <span style={{ color: '#28a745' }}>₹{Number(selectedOrder.totalAmount).toLocaleString()}</span>
              </h3>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
