import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { getProducts, getCategories } from '../data/products';

function Products() {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [searchParams, setSearchParams] = useSearchParams();

    const category = searchParams.get('category') || 'All';

    useEffect(() => {

        Promise.all([
            getProducts(),
            getCategories()
        ])
            .then(([p, c]) => {
                setProducts(p);
                setCategories(c);
            })
            .catch(() =>
                setError('Unable to load catalog. Check JSON Server.')
            )
            .finally(() => setLoading(false));

    }, []);

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(search.toLowerCase()) &&
        (category === 'All' || product.category === category)
    );

    return (
        <section className="products-page">

            <h1>Our Footwear Collection</h1>

            {error && <p>{error}</p>}

            <div className="filters">

                <input
                    type="text"
                    placeholder="Search shoes..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    value={category}
                    onChange={e =>
                        setSearchParams({ category: e.target.value })
                    }
                >
                    <option value="All">All Categories</option>

                    {categories.map(c => (
                        <option key={c.id} value={c.name}>
                            {c.name}
                        </option>
                    ))}

                </select>

            </div>

            {loading && <p>Loading products...</p>}

            <div className="product-container">

                {filteredProducts.map(product => (
                    <ProductCard
                        key={product.id}
                        product={product}
                    />
                ))}

            </div>

            {!loading && !error && filteredProducts.length === 0 && (
                <p>No products found.</p>
            )}

        </section>
    );
}

export default Products;