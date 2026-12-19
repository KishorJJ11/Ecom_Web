import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import * as api from '../api/client';
import '../Styles/MyOrders.css';

const MyOrders = ({ currentUser }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadOrders = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const data = await api.getUserOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(api.getErrorMessage(err, 'Failed to load orders.'));
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    api
      .getUserOrders()
      .then((data) => {
        if (!active) return;
        setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(api.getErrorMessage(err, 'Failed to load orders.'));
        setOrders([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser]);

  const handleCancelOrder = async (orderId, currentStatus) => {
    if (currentStatus !== 'Ordered') {
      toast.error('Order cannot be cancelled at this stage.');
      return;
    }
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    try {
      await api.cancelOrder(orderId);
      toast.success('Order cancelled successfully');
      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? { ...order, status: 'Cancelled' } : order))
      );
    } catch (error) {
      toast.error(api.getErrorMessage(error, 'Failed to cancel order'));
    }
  };

  if (!currentUser) {
    return (
      <div style={{ textAlign: 'center', marginTop: '80px', color: '#555' }}>
        <h2>Please log in to view your order history.</h2>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '10px 20px',
            marginTop: '15px',
            background: 'black',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Go Home
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '32px 20px 60px',
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <button
        onClick={() => {
          navigate('/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        style={{
          alignSelf: 'flex-start',
          background: 'transparent',
          color: 'var(--dark)',
          border: '1px solid var(--border)',
          padding: '8px 16px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          fontWeight: '600',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <FaArrowLeft style={{ marginRight: '6px' }} /> Continue Shopping
      </button>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #eee',
          paddingBottom: '15px',
        }}
      >
        <h1 style={{ fontSize: '24px', margin: 0 }}>Order History</h1>
        <button
          onClick={loadOrders}
          style={{
            background: 'none',
            border: '1px solid #ccc',
            padding: '5px 10px',
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          Refresh ⟳
        </button>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', marginTop: '40px', color: '#777' }}>Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: '50px', color: '#666' }}>
          <h3>No orders found.</h3>
          <p style={{ marginBottom: '20px' }}>Looks like you haven't placed any orders yet.</p>
          <button
            onClick={() => navigate('/')}
            style={{
              background: 'black',
              color: 'white',
              padding: '12px 24px',
              border: 'none',
              cursor: 'pointer',
              borderRadius: '5px',
              fontSize: '16px',
            }}
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
          {orders.map((order) => (
            <div
              key={order._id}
              style={{
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '20px',
                backgroundColor: order.status === 'Cancelled' ? '#f9f9f9' : 'white',
                opacity: order.status === 'Cancelled' ? 0.85 : 1,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  borderBottom: '1px solid #f0f0f0',
                  paddingBottom: '15px',
                  marginBottom: '15px',
                }}
              >
                <div>
                  <p style={{ fontSize: '14px', color: '#333', margin: '0 0 5px' }}>
                    Order ID:{' '}
                    <strong style={{ fontFamily: 'monospace' }}>
                      {String(order._id).slice(-8).toUpperCase()}
                    </strong>
                  </p>
                  <p style={{ fontSize: '13px', color: '#888', margin: 0 }}>
                    {new Date(order.orderDate).toLocaleString()}
                  </p>
                </div>
                <div>
                  <span
                    style={{
                      padding: '6px 12px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      backgroundColor:
                        order.status === 'Delivered'
                          ? '#28a745'
                          : order.status === 'Cancelled'
                            ? '#dc3545'
                            : order.status === 'Shipped'
                              ? '#17a2b8'
                              : '#ffc107',
                      color: 'white',
                    }}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                {order.cartItems.map((item, idx) => (
                  <div
                    key={idx}
                    style={{ display: 'flex', gap: '15px', marginBottom: '10px', alignItems: 'center' }}
                  >
                    <img
                      src={(item.images && item.images[0]) || item.image || 'https://placehold.co/70'}
                      alt={item.name}
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/70';
                      }}
                      style={{
                        width: '60px',
                        height: '60px',
                        objectFit: 'cover',
                        borderRadius: '4px',
                        border: '1px solid #eee',
                      }}
                    />
                    <div>
                      <p style={{ margin: '0 0 5px', fontWeight: '600', color: '#333' }}>{item.name}</p>
                      <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>
                        Size: {item.size}
                        {item.selectedThickness?.name ? ` • ${item.selectedThickness.name}` : ''} | Qty:{' '}
                        {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '1px solid #f0f0f0',
                  paddingTop: '15px',
                }}
              >
                <h3 style={{ margin: 0, fontSize: '18px' }}>
                  Total: ₹{Number(order.totalAmount).toLocaleString()}
                </h3>

                {order.status === 'Ordered' ? (
                  <button
                    onClick={() => handleCancelOrder(order._id, order.status)}
                    style={{
                      backgroundColor: 'white',
                      color: '#dc3545',
                      border: '1px solid #dc3545',
                      padding: '8px 16px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '14px',
                    }}
                  >
                    Cancel Order
                  </button>
                ) : (
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      color:
                        order.status === 'Shipped'
                          ? '#17a2b8'
                          : order.status === 'Delivered'
                            ? '#28a745'
                            : '#dc3545',
                    }}
                  >
                    {order.status === 'Shipped' && 'Out for Delivery 🚚'}
                    {order.status === 'Delivered' && 'Delivered ✅'}
                    {order.status === 'Cancelled' && 'Cancelled ❌'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
