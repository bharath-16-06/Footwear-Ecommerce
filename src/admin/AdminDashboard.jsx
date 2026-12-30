import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import {
    getProducts,
    getCategories,
    hasSavedCatalog,
    importSavedCatalog
} from '../data/products';

import api from '../api';

const emptyForm = {
    name: '',
    price: '',
    category: '',
    image: '',
    description: ''
};

function AdminDashboard() {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);

    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);
    const [categoryName, setCategoryName] = useState('');
    const [activeTab, setActiveTab] = useState('products');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [canImport, setCanImport] = useState(hasSavedCatalog);
    const [importing, setImporting] = useState(false);

    const navigate = useNavigate();

    const isAdmin = localStorage.getItem('isAdmin') === 'true';

    // Fetch data from JSON Server

    async function loadData() {

        setLoading(true);
        setError('');

        try {

            const [p, c, u, o] = await Promise.all([
                getProducts(),
                getCategories(),
                api.get('/users'),
                api.get('/orders')
            ]);

            setProducts(p);
            setCategories(c);
            setUsers(u.data);
            setOrders(o.data);

            setForm(prev => ({
                ...prev,
                category: c.some(
                    cat => cat.name === prev.category
                )
                    ? prev.category
                    : c[0]?.name || ''
            }));

        } catch (error) {

            setError(
                'Unable to load dashboard data. Check JSON Server and reload.'
            );

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (isAdmin) {
            loadData();
        }
    }, [isAdmin]);

    if (!isAdmin) {
        return <Navigate to="/admin-login" replace />;
    }

    // Recover previously saved products and categories

    async function recoverCatalog() {

        if (!window.confirm(
            'Import your saved products and categories? Matching products will be updated. No server records will be deleted.'
        )) {
            return;
        }

        setImporting(true);

        try {

            const result = await importSavedCatalog();

            setCanImport(false);

            await loadData();

            alert(
                'Import complete! Added products: ' +
                result.addedProducts +
                ', Updated products: ' +
                result.updatedProducts +
                ', Added categories: ' +
                result.addedCategories
            );

        } catch (error) {

            alert(
                'Import failed. Your browser data is unchanged. Check the server and retry. ' +
                error.message
            );

        } finally {
            setImporting(false);
        }
    }

    // Product Management

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    function resetForm() {

        setForm({
            ...emptyForm,
            category: categories[0]?.name || ''
        });

        setEditId(null);
    }

    async function handleSubmit(e) {

        e.preventDefault();

        if (loading || saving || importing) {
            return;
        }

        const product = {
            name: form.name.trim(),
            price: Number(form.price),
            category: form.category,
            image: form.image.trim(),
            description: form.description.trim()
        };

        if (
            !product.name ||
            !product.image ||
            !product.description ||
            !Number.isFinite(product.price) ||
            product.price < 1 ||
            !categories.some(c => c.name === product.category)
        ) {
            alert("Please enter valid product details");
            return;
        }

        setSaving(true);

        try {

            if (editId !== null) {

                const res = await api.patch(
                    '/products/' + encodeURIComponent(editId),
                    product
                );

                setProducts(old =>
                    old.map(p =>
                        p.id === editId ? res.data : p
                    )
                );

                alert("Product updated successfully!");

            } else {

                const res = await api.post(
                    '/products',
                    product
                );

                setProducts(old => [...old, res.data]);

                alert("Product added successfully!");
            }

            resetForm();

        } catch (error) {

            alert("Unable to save product. Check JSON Server.");

        } finally {
            setSaving(false);
        }
    }

    function editProduct(product) {
        setForm(product);
        setEditId(product.id);
    }

    async function deleteProduct(id) {

        if (
            loading ||
            saving ||
            importing ||
            !window.confirm("Delete this product?")
        ) {
            return;
        }

        setSaving(true);

        try {

            await api.delete(
                '/products/' + encodeURIComponent(id)
            );

            setProducts(old =>
                old.filter(p => p.id !== id)
            );

            if (editId === id) {
                resetForm();
            }

        } catch (error) {

            alert("Unable to delete product!");

        } finally {
            setSaving(false);
        }
    }

    // Category Management

    async function addCategory(e) {

        e.preventDefault();

        if (loading || saving || importing) {
            return;
        }

        const name = categoryName.trim();

        if (!name) {
            alert("Enter a category name!");
            return;
        }

        if (categories.some(
            category =>
                category.name.toLowerCase() === name.toLowerCase()
        )) {
            alert("Category already exists!");
            return;
        }

        setSaving(true);

        try {

            const res = await api.post('/categories', { name });

            setCategories(old => [...old, res.data]);

            setCategoryName('');

            if (!form.category) {
                setForm(prev => ({
                    ...prev,
                    category: name
                }));
            }

            alert("Category added successfully!");

        } catch (error) {

            alert("Unable to add category!");

        } finally {
            setSaving(false);
        }
    }

    async function deleteCategory(category) {

        if (loading || saving || importing) {
            return;
        }

        if (products.some(
            product => product.category === category.name
        )) {
            alert("Cannot delete a category containing products!");
            return;
        }

        if (categories.length === 1) {
            alert("At least one category is required!");
            return;
        }

        if (!window.confirm("Delete this category?")) {
            return;
        }

        setSaving(true);

        try {

            await api.delete(
                '/categories/' + encodeURIComponent(category.id)
            );

            const updated = categories.filter(
                c => c.id !== category.id
            );

            setCategories(updated);

            if (form.category === category.name) {

                setForm(prev => ({
                    ...prev,
                    category: updated[0]?.name || ''
                }));
            }

        } catch (error) {

            alert("Unable to delete category!");

        } finally {
            setSaving(false);
        }
    }

    // Order Management

    async function updateStatus(id, status) {

        if (loading || saving || importing) {
            return;
        }

        setSaving(true);

        try {

            const res = await api.patch(
                '/orders/' + encodeURIComponent(id),
                { status }
            );

            setOrders(old =>
                old.map(order =>
                    order.id === id ? res.data : order
                )
            );

            alert("Order status updated!");

        } catch (error) {

            alert("Unable to update order status!");

        } finally {
            setSaving(false);
        }
    }

    function logout() {

        localStorage.removeItem('isAdmin');

        navigate('/admin-login');
    }

    return (
        <div className="admin-page">

            <div className="admin-header">

                <h1>Admin Dashboard</h1>

                <button
                    className="logout-btn"
                    onClick={logout}
                >
                    Logout
                </button>

            </div>

            {error && <p>{error}</p>}

            {loading && <p>Loading dashboard...</p>}

            {/* Recover Previous Products */}

            {canImport && (

                <div className="admin-form">

                    <h2>Recover Previous Catalog</h2>

                    <p>
                        Import products and categories saved in this
                        browser into db.json.
                    </p>

                    <button
                        className="btn"
                        onClick={recoverCatalog}
                        disabled={importing || loading}
                    >
                        {importing
                            ? 'Importing...'
                            : 'Import Saved Products & Categories'}
                    </button>

                </div>
            )}

            {/* Dashboard Statistics */}

            <div className="admin-stats">

                <div className="admin-stat">
                    <h3>Total Products</h3>
                    <h1>{products.length}</h1>
                </div>

                <div className="admin-stat">
                    <h3>Categories</h3>
                    <h1>{categories.length}</h1>
                </div>

                <div className="admin-stat">
                    <h3>Customers</h3>
                    <h1>{users.length}</h1>
                </div>

                <div className="admin-stat">
                    <h3>Total Orders</h3>
                    <h1>{orders.length}</h1>
                </div>

            </div>

            {/* Dashboard Navigation */}

            <div className="admin-tabs">

                <button onClick={() => setActiveTab('products')}>
                    Products
                </button>

                <button onClick={() => setActiveTab('categories')}>
                    Categories
                </button>

                <button onClick={() => setActiveTab('customers')}>
                    Customers
                </button>

                <button onClick={() => setActiveTab('orders')}>
                    Orders
                </button>

            </div>

            {/* Product Management */}

            {activeTab === 'products' && (

                <>

                    <form
                        className="admin-form"
                        onSubmit={handleSubmit}
                    >

                        <h2>
                            {editId !== null
                                ? "Edit Product"
                                : "Add Product"}
                        </h2>

                        <input
                            name="name"
                            placeholder="Product Name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="number"
                            name="price"
                            placeholder="Price"
                            value={form.price}
                            onChange={handleChange}
                            min="1"
                            required
                        />

                        <select
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            required
                        >

                            <option value="">
                                Select Category
                            </option>

                            {categories.map(category => (

                                <option
                                    key={category.id}
                                    value={category.name}
                                >
                                    {category.name}
                                </option>

                            ))}

                        </select>

                        <input
                            name="image"
                            placeholder="/images/shoe1.jpg"
                            value={form.image}
                            onChange={handleChange}
                            required
                        />

                        <textarea
                            name="description"
                            placeholder="Product Description"
                            value={form.description}
                            onChange={handleChange}
                            required
                        />

                        <button
                            type="submit"
                            className="btn"
                            disabled={loading || saving || importing}
                        >
                            {editId !== null
                                ? "Update Product"
                                : "Add Product"}
                        </button>

                        {editId !== null && (

                            <button
                                type="button"
                                className="remove-btn"
                                onClick={resetForm}
                                disabled={loading || saving || importing}
                            >
                                Cancel
                            </button>

                        )}

                    </form>

                    <h2>Manage Products</h2>

                    <div className="admin-table-container">

                        <table className="admin-table">

                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {products.map(product => (

                                    <tr key={product.id}>

                                        <td>
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                            />
                                        </td>

                                        <td>{product.name}</td>

                                        <td>{product.category}</td>

                                        <td>₹{product.price}</td>

                                        <td>

                                            <button
                                                className="edit-btn"
                                                disabled={loading || saving || importing}
                                                onClick={() =>
                                                    editProduct(product)
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="remove-btn"
                                                disabled={loading || saving || importing}
                                                onClick={() =>
                                                    deleteProduct(product.id)
                                                }
                                            >
                                                Delete
                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </>

            )}

            {/* Category Management */}

            {activeTab === 'categories' && (

                <>

                    <form
                        className="admin-form"
                        onSubmit={addCategory}
                    >

                        <h2>Add Category</h2>

                        <input
                            placeholder="Category Name"
                            value={categoryName}
                            onChange={e =>
                                setCategoryName(e.target.value)
                            }
                            required
                        />

                        <button
                            className="btn"
                            disabled={loading || saving || importing}
                        >
                            Add Category
                        </button>

                    </form>

                    {categories.map(category => (

                        <div
                            className="category-row"
                            key={category.id}
                        >

                            <h3>{category.name}</h3>

                            <button
                                className="remove-btn"
                                disabled={loading || saving || importing}
                                onClick={() => deleteCategory(category)}
                            >
                                Delete
                            </button>

                        </div>

                    ))}

                </>

            )}

            {/* Customer Management */}

            {activeTab === 'customers' && (

                <div className="admin-table-container">

                    <h2>Customer Details</h2>

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Customer ID</th>
                                <th>Name</th>
                                <th>Email</th>
                            </tr>
                        </thead>

                        <tbody>

                            {users.map(user => (

                                <tr key={user.id}>

                                    <td>{user.id}</td>

                                    <td>{user.name}</td>

                                    <td>{user.email}</td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

            {/* Order Management */}

            {activeTab === 'orders' && (

                <div className="admin-table-container">

                    <h2>Manage Orders</h2>

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Address</th>
                                <th>Total</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {orders.map(order => (

                                <tr key={order.id}>

                                    <td>{order.id}</td>

                                    <td>{order.customerName}</td>

                                    <td>{order.address}</td>

                                    <td>₹{order.total}</td>

                                    <td>

                                        <select
                                            value={order.status}
                                            disabled={loading || saving || importing}
                                            onChange={e =>
                                                updateStatus(
                                                    order.id,
                                                    e.target.value
                                                )
                                            }
                                        >

                                            <option>Pending</option>
                                            <option>Processing</option>
                                            <option>Shipped</option>
                                            <option>Delivered</option>
                                            <option>Cancelled</option>

                                        </select>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default AdminDashboard;