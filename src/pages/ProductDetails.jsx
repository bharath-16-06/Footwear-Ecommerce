import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getProduct } from '../data/products';

function ProductDetails() {

    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [size, setSize] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {

        let active = true;

        setProduct(null);
        setError('');
        setSize('');

        getProduct(id)
            .then(p => {
                if (active) {
                    setProduct(p);
                }
            })
            .catch(() => {
                if (active) {
                    setError(
                        'Product not found or JSON Server unavailable.'
                    );
                }
            });

        return () => {
            active = false;
        };

    }, [id]);

    if (error) {
        return <h2>{error}</h2>;
    }

    if (!product) {
        return <h2>Loading product...</h2>;
    }

    function addToCart() {

        if (!size) {
            alert("Please select a shoe size");
            return;
        }

        const cart = JSON.parse(
            localStorage.getItem('cart') || '[]'
        );

        const existing = cart.find(
            item =>
                (
                    String(item.id) === String(product.id) ||
                    (
                        product.legacyId &&
                        String(item.id) === product.legacyId
                    )
                ) &&
                item.size === size
        );

        if (existing) {

            Object.assign(existing, product, {
                size: size,
                quantity: existing.quantity + 1
            });

        } else {

            cart.push({
                ...product,
                size: size,
                quantity: 1
            });
        }

        localStorage.setItem(
            'cart',
            JSON.stringify(cart)
        );

        alert("Product added to cart successfully!");
    }

    return (
        <div className="product-details">

            <img
                src={product.image}
                alt={product.name}
            />

            <div className="details-info">

                <h1>{product.name}</h1>

                <h2>₹{product.price}</h2>

                <p>{product.description}</p>

                <label>Select Size (UK)</label>

                <select
                    value={size}
                    onChange={e => setSize(e.target.value)}
                >
                    <option value="">Select Size</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9</option>
                    <option value="10">10</option>
                </select>

                <button
                    className="btn"
                    onClick={addToCart}
                >
                    Add to Cart
                </button>

            </div>
        </div>
    );
}

export default ProductDetails;