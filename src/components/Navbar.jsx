import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaUser } from 'react-icons/fa';

function Navbar({ user, logout }) {
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate('/login');
    }

    return (
        <nav className="navbar">

            <Link to="/" className="logo">SoleStyle</Link>

            <div className="nav-links">

                <Link to="/">Home</Link>
                <Link to="/products">Products</Link>
                <Link to="/orders">My Orders</Link>
                <Link to="/contact">Contact</Link>

                {user ? (
                    <>
                        <span className="user-name">
                            <FaUser /> {user.name}
                        </span>

                        <button
                            className="logout-btn"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <Link to="/login">
                        <FaUser /> Login
                    </Link>
                )}

                <Link to="/cart">
                    <FaShoppingCart /> Cart
                </Link>

            </div>
        </nav>
    );
}

export default Navbar;