import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function Orders({ user }) {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            api.get('/orders', {
                params: {
                    userId: user.id
                }
            })
            .then(res => {
                setOrders(res.data.reverse());
            })
            .catch(() => {
                setError('Unable to load orders');
            });
        }
    }, [user]);

    if (!user) {
        return (
            <div className="empty-cart">
                <h2>Please login to view your orders</h2>

                <Link to="/login" className="btn">
                    Login
                </Link>
            </div>
        );
    }

    return (
        <div className="orders-page">

            <h1>My Orders</h1>

            {error && <p>{error}</p>}

            {orders.length === 0 && !error ? (
                <div className="empty-cart">
                    <h2>No orders found</h2>

                    <Link to="/products" className="btn">
                        Start Shopping
                    </Link>
                </div>
            ) : (
                orders.map(order => (
                    <div className="order-card" key={order.id}>

                        <div className="order-header">
                            <div>
                                <h3>Order #{order.id}</h3>

                                <p>
                                    {new Date(order.date)
                                        .toLocaleDateString('en-IN')}
                                </p>
                            </div>

                            <span className="order-status">
                                {order.status}
                            </span>
                        </div>

                        {order.items.map(item => (
                            <div
                                className="order-item"
                                key={`${item.id}-${item.size}`}
                            >
                                <img
                                    src={item.image}
                                    alt={item.name}
                                />

                                <div>
                                    <h3>{item.name}</h3>
                                    <p>Size: {item.size}</p>
                                    <p>Quantity: {item.quantity}</p>
                                    <p>₹{item.price * item.quantity}</p>
                                </div>
                            </div>
                        ))}

                        <div className="order-summary">
                            <p>Payment: {order.paymentMethod}</p>
                            <p>Delivery Address: {order.address}</p>
                            <h3>Total: ₹{order.total}</h3>
                        </div>

                    </div>
                ))
            )}

        </div>
    );
}

export default Orders;