import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { QRCodeCanvas } from 'qrcode.react';
import * as api from '../api/client';
import '../Styles/Checkout.css';

function Checkout({ cart, clearCart, currentUser }) {
  const navigate = useNavigate();

  const SHOP_UPI_ID = import.meta.env.VITE_SHOP_UPI_ID || 'methakadai@upi';
  const SHOP_NAME = import.meta.env.VITE_SHOP_NAME || 'MethaKadai';

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    paymentMethod: 'COD',
  });
  const [transactionId, setTransactionId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totalAmount = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  useEffect(() => {
    if (!currentUser) {
      toast.error('Please log in to continue checkout');
      navigate('/');
      return;
    }

    api
      .getUser(currentUser)
      .then((user) => {
        if (user) {
          setFormData((prev) => ({
            ...prev,
            name: user.username || '',
            address: user.address || '',
            phone: user.phone || '',
          }));
        }
      })
      .catch(() => {
        // Non-blocking: user can still type shipping details manually
      });
  }, [currentUser, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    if (formData.name.trim().length < 2) {
      toast.error('Please enter a valid recipient name');
      return;
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(formData.phone.trim())) {
      toast.error('Please enter a valid phone number');
      return;
    }

    if (formData.address.trim().length < 5) {
      toast.error('Please enter a complete delivery address');
      return;
    }

    if (formData.paymentMethod === 'UPI' && !transactionId.trim()) {
      toast.error('Please enter the UPI Transaction ID');
      return;
    }

    const orderData = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      paymentMethod: formData.paymentMethod,
      transactionId: formData.paymentMethod === 'UPI' ? transactionId.trim() : 'COD-Order',
      cartItems: cart.map((item) => ({
        productId: item._id,
        name: item.name,
        size: item.size,
        price: item.price,
        quantity: item.quantity,
        images: item.images || [],
        image: item.image || '',
        selectedThickness: item.selectedThickness || undefined,
      })),
    };

    try {
      setSubmitting(true);
      await api.addOrder(orderData);
      toast.success('Order placed successfully!');
      clearCart();
      navigate('/myorders');
    } catch (error) {
      toast.error(api.getErrorMessage(error, 'Failed to place order.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout-container">
      <h2>Checkout</h2>

      <div className="checkout-content">
        <form className="checkout-form" onSubmit={handlePlaceOrder}>
          <h3>Shipping Details</h3>
          <label>Name:</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required />

          <label>Phone Number:</label>
          <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required />

          <label>Address:</label>
          <textarea name="address" value={formData.address} onChange={handleChange} required></textarea>

          <h3>Payment Method</h3>
          <div className="payment-options">
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={formData.paymentMethod === 'COD'}
                onChange={handleChange}
              />
              Cash on Delivery (COD)
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="UPI"
                checked={formData.paymentMethod === 'UPI'}
                onChange={handleChange}
              />
              UPI / Online Payment
            </label>
          </div>

          {formData.paymentMethod === 'UPI' && (
            <div className="upi-section">
              <p className="upi-instruction">
                Scan QR Code to Pay <b>₹{totalAmount.toLocaleString()}</b>
              </p>

              <div className="qr-box">
                <QRCodeCanvas
                  value={`upi://pay?pa=${SHOP_UPI_ID}&pn=${SHOP_NAME}&am=${totalAmount}&cu=INR`}
                  size={160}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  level="H"
                />
              </div>

              <p className="small-note">Supported Apps: GPay, PhonePe, Paytm</p>

              <label style={{ marginTop: '15px' }}>Transaction ID / UTR:</label>
              <input
                type="text"
                placeholder="Enter Transaction ID"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                className="transaction-input"
                required
              />
            </div>
          )}

          <button type="submit" className="place-order-btn" disabled={submitting}>
            {submitting
              ? 'Placing Order...'
              : `${formData.paymentMethod === 'UPI' ? 'Confirm Payment & Order' : 'Place Order'} - ₹${totalAmount.toLocaleString()}`}
          </button>
        </form>

        <div className="order-summary-box">
          <h3>Order Summary</h3>
          {cart.map((item, index) => (
            <div key={`${item._id}-${index}`} className="summary-item">
              <span>
                {item.name}
                {item.selectedThickness?.name ? ` (${item.selectedThickness.name})` : ''} (x{item.quantity})
              </span>
              <span>₹{(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
          <hr />
          <div className="total-row">
            <span>Total:</span>
            <span>₹{totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
