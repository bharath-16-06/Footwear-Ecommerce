import { Link } from 'react-router-dom';

function Footer() {
    return (
        <footer className="footer">
            <h3>SoleStyle</h3>

            <p>Your destination for stylish footwear.</p>

            <Link to="/admin-login" className="admin-link">
                Admin Login
            </Link>

            <p>
                © {new Date().getFullYear()} SoleStyle.
                All rights reserved.
            </p>
        </footer>
    );
}

export default Footer;