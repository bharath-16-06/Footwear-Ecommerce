import { Link } from 'react-router-dom';

function ProductCard({ product }) {
    return (
        <div className="product-card">
            <img src={product.image} alt={product.name} />

            <h3>{product.name}</h3>
            <p>{product.category}</p>
            <h4>₹{product.price}</h4>

            <Link to={`/products/${product.id}`} className="btn">
                View Details
            </Link>
        </div>
    );
}

export default ProductCard;