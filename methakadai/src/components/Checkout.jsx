import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// import axios from 'axios';
import * as db from '../utils/db';
import { toast } from 'react-hot-toast';
import { QRCodeCanvas } from 'qrcode.react'; 
import '../Styles/Checkout.css';

function Checkout({ cart, clearCart, currentUser }) {
  const navigate = useNavigate();

  // UPI Configuration
  const SHOP_UPI_ID = "6374174627@upi"; 
  const SHOP_NAME = "Kishore Kishore"; 

  // 🔥 URL FIX (Idhu dhaan main change)
  const API_URL = window.location.hostname === "localhost" 
    ? "http://localhost:5000" 
    : "https://methakadai.onrender.com";

  const [formData, setFormData] = useState({
    name: '', address: '', phone: '', paymentMethod: 'COD'
  });
  
  const [transactionId, setTransactionId] = useState('');

  const totalAmount = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  useEffect(() => {
    if (currentUser) {
        db.getUser(currentUser)
            .then(user => {
                if (user) {
                    setFormData({
                        name: user.username || '',
                        address: user.address || '',
                        phone: user.phone || '',
                        paymentMethod: 'COD'
                    });
                    toast.success("Shipping details auto-filled");
                }
            })
            .catch(err => console.error("Error fetching user details"));
    }
  }, [currentUser]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) { toast.error("Your cart is empty"); return; }

    if (formData.paymentMethod === 'UPI' && !transactionId) {
        toast.error("Please enter the Transaction ID");
        return;
    }

    const orderData = {
        ...formData,
        username: currentUser,
        cartItems: cart,
        totalAmount: totalAmount,
        orderDate: new Date(),
        transactionId: formData.paymentMethod === 'UPI' ? transactionId : 'COD-Order' 
    };

    try {
        await db.addOrder(orderData);

        // --- TELEGRAM BOT INTEGRATION ---
        const TELEGRAM_BOT_TOKEN = "8755288554:AAG8Q5E_nr6fNE41fBy5nOemK3nfUnjmBn8";
        const TELEGRAM_CHAT_ID = "1317341151";
        
        let itemsText = cart.map(item => `- ${item.name} (Qty: ${item.quantity}) - ₹${item.price * item.quantity}`).join('\n');
        let fullMessage = `🛒 *New Order Received!*\n\n👤 *Customer:* ${formData.name}\n📞 *Phone:* ${formData.phone}\n📍 *Address:* ${formData.address}\n\n📦 *Items:*\n${itemsText}\n\n💰 *Total Amount:* ₹${totalAmount}\n💳 *Payment Mode:* ${formData.paymentMethod}\n🆔 *Transaction ID:* ${formData.paymentMethod === 'UPI' ? transactionId : 'COD'}`;

        try {
            const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: TELEGRAM_CHAT_ID,
                    text: `<b>🛒 New Order Received!</b>\n\n<b>👤 Customer:</b> ${formData.name}\n<b>📞 Phone:</b> ${formData.phone}\n<b>📍 Address:</b> ${formData.address}\n\n<b>📦 Items:</b>\n${itemsText}\n\n<b>💰 Total Amount:</b> ₹${totalAmount}\n<b>💳 Payment Mode:</b> ${formData.paymentMethod}\n<b>🆔 Transaction ID:</b> ${formData.paymentMethod === 'UPI' ? transactionId : 'COD'}`,
                    parse_mode: 'HTML'
                })
            });
            const data = await response.json();
            if (!data.ok) {
                console.error('Telegram API Error:', data);
            }
        } catch (e) {
            console.error('Telegram Notification Failed', e);
        }

        toast.success("Order placed successfully! 🎉");
        clearCart();
        navigate('/myorders'); // Redirect to My Orders page instead of Home
    } catch (error) {
        console.error("Order Error:", error);
        toast.error("Failed to place order.");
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
            <input type="text" name="phone" value={formData.phone} onChange={handleChange} required />
            
            <label>Address:</label>
            <textarea name="address" value={formData.address} onChange={handleChange} required></textarea>

            <h3>Payment Method</h3>
            <div className="payment-options">
                <label>
                    <input type="radio" name="paymentMethod" value="COD" checked={formData.paymentMethod === 'COD'} onChange={handleChange}/> 
                    Cash on Delivery (COD)
                </label>
                <label>
                    <input type="radio" name="paymentMethod" value="UPI" checked={formData.paymentMethod === 'UPI'} onChange={handleChange}/> 
                    UPI / Online Payment
                </label>
            </div>

            {/* --- UPI QR CODE SECTION --- */}
            {formData.paymentMethod === 'UPI' && (
                <div className="upi-section">
                    <p className="upi-instruction">Scan QR Code to Pay <b>₹{totalAmount}</b></p>
                    
                    <div className="qr-box">
                        <QRCodeCanvas 
                            value={`upi://pay?pa=${SHOP_UPI_ID}&pn=${SHOP_NAME}&am=${totalAmount}&cu=INR`}
                            size={160}
                            bgColor={"#ffffff"}
                            fgColor={"#000000"}
                            level={"H"} 
                        />
                    </div>
                    
                    <p className="small-note">Supported Apps: GPay, PhonePe, Paytm</p>

                    <label style={{marginTop: '15px'}}>Transaction ID / UTR:</label>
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

            <button type="submit" className="place-order-btn">
                {formData.paymentMethod === 'UPI' ? 'Confirm Payment & Order' : 'Place Order'} - ₹{totalAmount.toLocaleString()}
            </button>
        </form>

        <div className="order-summary-box">
            <h3>Order Summary</h3>
            {cart.map((item, index) => (
                <div key={index} className="summary-item">
                    <span>{item.name} (x{item.quantity})</span>
                    <span>₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
            ))}
            <hr />
            <div className="total-row"><span>Total:</span><span>₹{totalAmount.toLocaleString()}</span></div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;