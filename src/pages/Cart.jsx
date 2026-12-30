import { useState } from 'react';
import { Link } from 'react-router-dom';

function Cart() {
    const [cart, setCart] = useState(() =>
        JSON.parse(localStorage.getItem('cart') || '[]')
    );

    function updateCart(updatedCart) {
        setCart(updatedCart);

        localStorage.setItem(
            'cart',
            JSON.stringify(updatedCart)
        );
    }

    function changeQuantity(id, size, change) {
        const updatedCart = cart.map(item =>
            item.id === id && item.size === size
                ? {
                    ...item,
                    quantity: Math.max(1, item.quantity + change)
                }
                : item
        );

        updateCart(updatedCart);
    }

    function removeItem(id, size) {
        const updatedCart = cart.filter(
            item => !(item.id === id && item.size === size)
        );

        updateCart(updatedCart);
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    return (
        <div className="cart-page">

            <h1>Shopping Cart</h1>

            {cart.length === 0 ? (
                <div className="empty-cart">
                    <h2>Your cart is empty</h2>

                    <Link to="/products" className="btn">
                        Continue Shopping
                    </Link>
                </div>
            ) : (
                <>
                    {cart.map(item => (
                        <div
                            className="cart-item"
                            key={`${item.id}-${item.size}`}
                        >
                            <img
                                src={item.image}
                                alt={item.name}
                            />

                            <div className="cart-info">
                                <h3>{item.name}</h3>
                                <p>Size: {item.size}</p>
                                <p>Price: ₹{item.price}</p>
                            </div>

                            <div className="quantity">
                                <button
                                    onClick={() =>
                                        changeQuantity(
                                            item.id, item.size, -1
                                        )
                                    }
                                >
                                    -
                                </button>

                                <span>{item.quantity}</span>

                                <button
                                    onClick={() =>
                                        changeQuantity(
                                            item.id, item.size, 1
                                        )
                                    }
                                >
                                    +
                                </button>
                            </div>

                            <h3>
                                ₹{item.price * item.quantity}
                            </h3>

                            <button
                                className="remove-btn"
                                onClick={() =>
                                    removeItem(item.id, item.size)
                                }
                            >
                                Remove
                            </button>
                        </div>
                    ))}

                    <div className="cart-summary">
                        <h2>Total: ₹{total}</h2>

                        <Link to="/checkout" className="btn">
                            Proceed to Checkout
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
}

export default Cart;