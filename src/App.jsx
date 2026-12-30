import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Contact from './pages/Contact';

import AdminLogin from './admin/AdminLogin';
import AdminDashboard from './admin/AdminDashboard';

function App() {
    const [user, setUser] = useState(() =>
        JSON.parse(localStorage.getItem('currentUser') || 'null')
    );

    function handleLogin(userDetails) {
        localStorage.setItem(
            'currentUser',
            JSON.stringify(userDetails)
        );

        setUser(userDetails);
    }

    function handleLogout() {
        localStorage.removeItem('currentUser');
        setUser(null);
    }

    return (
        <>
            <Navbar user={user} logout={handleLogout} />

            <main>
                <Routes>
                    <Route path="/" element={<Home />} />

                    <Route path="/products" element={<Products />} />

                    <Route path="/products/:id" element={<ProductDetails />} />

                    <Route path="/login" element={<Login onLogin={handleLogin} />} />

                    <Route path="/register" element={<Register />} />

                    <Route path="/cart" element={<Cart />} />

                    <Route path="/checkout" element={<Checkout user={user} />} />

                    <Route path="/orders" element={<Orders user={user} />} />

                    <Route path="/contact" element={<Contact user={user} />} />

                    <Route path="/admin-login" element={<AdminLogin />} />

                    <Route path="/admin" element={<AdminDashboard />} />
                </Routes>
            </main>

            <Footer />
        </>
    );
}

export default App;