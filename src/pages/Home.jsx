import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../data/products';

function Home() {
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        getCategories()
            .then(setCategories)
            .catch(() =>
                setError('Unable to load categories. Check JSON Server.')
            );
    }, []);

    return (
        <div>

            <section className="hero">
                <h1>Step Into Style</h1>

                <p>
                    Discover comfort, quality and style in every step.
                </p>

                <Link to="/products" className="btn">
                    Shop Now
                </Link>
            </section>

            <section className="categories">

                <h2>Shop by Category</h2>

                {error && <p>{error}</p>}

                <div className="category-container">

                    {categories.map(category => (
                        <Link
                            key={category.id}
                            to={`/products?category=${encodeURIComponent(category.name)}`}
                            className="category-card"
                        >
                            {category.name} Footwear
                        </Link>
                    ))}

                </div>
            </section>

        </div>
    );
}

export default Home;