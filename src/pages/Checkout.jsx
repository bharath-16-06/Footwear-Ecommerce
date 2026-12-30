import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

function Checkout({ user }) {
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();

    const cart = JSON.parse(
        localStorage.getItem('cart') || '[]'
    );

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    async function placeOrder(e) {
        e.preventDefault();

        if (!address.trim()) {
            alert("Please enter a valid address");
            return;
        }

        setSubmitting(true);

        try {
            const newOrder = {
                userId: user.id,
                customerName: user.name,
                email: user.email,
                address: address.trim(),
                phone: phone,
                items: cart,
                total: total,
                paymentMethod: "Cash on Delivery",
                status: "Pending",
                date: new Date().toISOString()
            };

            await api.post('/orders', newOrder);

            localStorage.removeItem('cart');

            alert("Order placed successfully!");

            navigate('/orders');

        } catch (error) {
            alert("Unable to place order. Check your server.");

        } finally {
            setSubmitting(false);
        }
    }

    if (!user) {
        return (
            <div className="empty-cart">
                <h2>Please login to place your order</h2>

                <Link to="/login" className="btn">
                    Login
                </Link>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="empty-cart">
                <h2>Your cart is empty</h2>

                <Link to="/products" className="btn">
                    Shop Now
                </Link>
            </div>
        );
    }

    return (
        <div className="auth-page">

            <form
                className="auth-card checkout-card"
                onSubmit={placeOrder}
            >
                <h2>Checkout</h2>

                <label>Customer Name</label>
                <input
                    type="text"
                    value={user.name}
                    readOnly
                />

                <label>Email</label>
                <input
                    type="email"
                    value={user.email}
                    readOnly
                />

                <label>Phone Number</label>
                <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    pattern="[0-9]{10}"
                    required
                />

                <label>Delivery Address</label>
                <textarea
                    placeholder="Enter delivery address"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    minLength={10}
                    required
                />

                <label>Payment Method</label>
                <input
                    value="Cash on Delivery"
                    readOnly
                />

                <h3>Total Amount: ₹{total}</h3>

                <button
                    type="submit"
                    className="btn"
                    disabled={submitting}
                >
                    {submitting ? 'Placing Order...' : 'Place Order'}
                </button>

            </form>
        </div>
    );
}

export default Checkout;